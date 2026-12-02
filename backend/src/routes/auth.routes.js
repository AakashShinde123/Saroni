/**
 * AUTH ROUTES - Enhanced Security
 * Welnaceuticals
 *
 * Security Features:
 * - Hashed OTP storage (bcrypt)
 * - CSRF token validation
 * - Request ID tracking
 * - Firebase multi-provider authentication
 */

const express = require('express');
const bcrypt = require('bcrypt');
const { body, validationResult } = require('express-validator');
const jwtService = require('../services/jwt.service');
const msg91Service = require('../services/msg91.service');
const watiService = require('../services/wati.service');
const firebaseService = require('../services/firebase.service');
const { authenticate } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

const OTP_HASH_ROUNDS = 6;

// Send OTP
router.post('/phone/send-otp', [body('phone').isMobilePhone('any')], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) throw new AppError('Invalid phone', 400);

    const { phone } = req.body;
    const recentOTPs = await req.prisma.oTP.count({
      where: { identifier: phone, type: 'LOGIN', createdAt: { gte: new Date(Date.now() - 3600000) } },
    });
    if (recentOTPs >= 3) throw new AppError('Too many requests', 429);

    const plainOtp = jwtService.generateOTP(6);
    const hashedOtp = await bcrypt.hash(plainOtp, OTP_HASH_ROUNDS);
    
    await req.prisma.oTP.create({ 
      data: { identifier: phone, code: hashedOtp, type: 'LOGIN', expiresAt: new Date(Date.now() + 300000) } 
    });

    await msg91Service.sendOTP(phone, plainOtp);
    try { await watiService.sendOTP(phone, plainOtp); } catch {}

    res.json({ success: true, message: 'OTP sent', maskedPhone: phone.replace(/(\d{2})\d{6}(\d{2})/, '$1******$2'), expiresIn: 300, requestId: req.requestId });
  } catch (error) { next(error); }
});

// Verify OTP
router.post('/phone/verify-otp', [body('phone').isMobilePhone('any'), body('otp').isLength({ min: 6, max: 6 })], async (req, res, next) => {
  try {
    const { phone, otp } = req.body;
    const otpRecord = await req.prisma.oTP.findFirst({
      where: { identifier: phone, type: 'LOGIN', verified: false, expiresAt: { gte: new Date() } },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) throw new AppError('OTP expired', 400);
    if (otpRecord.attempts >= 3) throw new AppError('Too many attempts', 429);
    
    const isValidOtp = await bcrypt.compare(otp, otpRecord.code);
    if (!isValidOtp) {
      await req.prisma.oTP.update({ where: { id: otpRecord.id }, data: { attempts: { increment: 1 } } });
      throw new AppError('Invalid OTP', 400);
    }

    await req.prisma.oTP.update({ where: { id: otpRecord.id }, data: { verified: true } });

    let user = await req.prisma.user.findUnique({ where: { phone } });
    if (!user) {
      user = await req.prisma.user.create({ data: { phone, phoneVerified: true, role: 'CUSTOMER' } });
    } else {
      await req.prisma.user.update({ where: { id: user.id }, data: { phoneVerified: true, lastLoginAt: new Date() } });
    }

    const tokens = jwtService.generateTokenPair(user.id, { role: user.role });
    await req.prisma.session.create({ data: { userId: user.id, token: tokens.accessToken, refreshToken: tokens.refreshToken, expiresAt: new Date(Date.now() + 7 * 86400000), ipAddress: req.ip, userAgent: req.get('User-Agent') } });

    res.cookie('accessToken', tokens.accessToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 24 * 3600000 });
    res.cookie('refreshToken', tokens.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 7 * 86400000 });

    res.json({ success: true, user: { id: user.id, phone: user.phone, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role }, tokens, requestId: req.requestId });
  } catch (error) { next(error); }
});

// Magic Link
router.post('/email/send-link', [body('email').isEmail()], async (req, res, next) => {
  try {
    const { email } = req.body;
    const token = jwtService.generateRandomToken(64);
    await req.prisma.magicLink.create({ data: { email, token, expiresAt: new Date(Date.now() + 900000) } });
    await msg91Service.sendMagicLinkEmail(email, `${process.env.FRONTEND_URL}/auth/verify?token=${token}`);
    res.json({ success: true, message: 'Magic link sent', maskedEmail: email.replace(/(.{2}).*(@.*)/, '$1***$2'), requestId: req.requestId });
  } catch (error) { next(error); }
});

// Verify Magic Link
router.post('/email/verify', [body('token').isLength({ min: 64 })], async (req, res, next) => {
  try {
    const { token } = req.body;
    const magicLink = await req.prisma.magicLink.findUnique({ where: { token } });
    if (!magicLink || magicLink.used || magicLink.expiresAt < new Date()) throw new AppError('Invalid or expired link', 400);

    await req.prisma.magicLink.update({ where: { id: magicLink.id }, data: { used: true } });

    let user = await req.prisma.user.findUnique({ where: { email: magicLink.email } });
    if (!user) user = await req.prisma.user.create({ data: { email: magicLink.email, emailVerified: true, role: 'CUSTOMER' } });
    else await req.prisma.user.update({ where: { id: user.id }, data: { emailVerified: true, lastLoginAt: new Date() } });

    const tokens = jwtService.generateTokenPair(user.id, { role: user.role });
    await req.prisma.session.create({ data: { userId: user.id, token: tokens.accessToken, refreshToken: tokens.refreshToken, expiresAt: new Date(Date.now() + 7 * 86400000) } });

    res.json({ success: true, user: { id: user.id, email: user.email, firstName: user.firstName, role: user.role }, tokens, requestId: req.requestId });
  } catch (error) { next(error); }
});

// Refresh
router.post('/refresh', async (req, res, next) => {
  try {
    const refreshToken = req.body.refreshToken || req.cookies.refreshToken;
    if (!refreshToken) throw new AppError('Refresh token required', 401);

    const result = jwtService.verifyRefreshToken(refreshToken);
    if (!result.valid) throw new AppError('Invalid refresh token', 401);

    const session = await req.prisma.session.findUnique({ where: { refreshToken }, include: { user: true } });
    if (!session || !session.isValid) throw new AppError('Session expired', 401);

    const tokens = jwtService.generateTokenPair(session.userId, { role: session.user.role });
    await req.prisma.session.update({ where: { id: session.id }, data: { token: tokens.accessToken, refreshToken: tokens.refreshToken, lastActiveAt: new Date() } });

    res.json({ success: true, tokens, requestId: req.requestId });
  } catch (error) { next(error); }
});

// Logout
router.post('/logout', authenticate, async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '') || req.cookies.accessToken;
    await req.prisma.session.updateMany({ where: { userId: req.userId, token }, data: { isValid: false } });
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.json({ success: true, message: 'Logged out', requestId: req.requestId });
  } catch (error) { next(error); }
});

// Me
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await req.prisma.user.findUnique({
      where: { id: req.userId },
      select: { id: true, email: true, phone: true, firstName: true, lastName: true, avatar: true, role: true, emailVerified: true, phoneVerified: true, createdAt: true },
    });
    res.json({ success: true, user, requestId: req.requestId });
  } catch (error) { next(error); }
});

// =============================================================================
// FIREBASE AUTHENTICATION
// =============================================================================

/**
 * Firebase Authentication
 * Verifies Firebase ID token and creates/updates user in database
 * Supports: phone, google, apple, email providers
 */
router.post('/firebase', [
  body('idToken').isString().notEmpty(),
  body('provider').isIn(['phone', 'google', 'apple', 'email']),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Invalid request', 400);
    }

    const { idToken, provider } = req.body;

    // Verify Firebase ID token
    const verificationResult = await firebaseService.verifyIdToken(idToken);
    if (!verificationResult.valid) {
      throw new AppError('Invalid or expired token', 401);
    }

    const { uid, email, emailVerified, phone, name, picture } = verificationResult;
    const { firstName, lastName } = firebaseService.extractName(verificationResult);

    // Find or create user based on provider
    let user;

    // Check by Firebase UID in OAuthAccount first
    const existingOAuth = await req.prisma.oAuthAccount.findFirst({
      where: { providerId: uid },
      include: { user: true },
    });

    if (existingOAuth) {
      // User already linked via OAuth
      user = existingOAuth.user;

      // Update user info if needed
      const updateData = {};
      if (picture && !user.avatar) updateData.avatar = picture;
      if (firstName && !user.firstName) updateData.firstName = firstName;
      if (lastName && !user.lastName) updateData.lastName = lastName;
      if (email && !user.email) updateData.email = email;
      if (phone && !user.phone) updateData.phone = phone;
      updateData.lastLoginAt = new Date();

      if (Object.keys(updateData).length > 0) {
        user = await req.prisma.user.update({
          where: { id: user.id },
          data: updateData,
        });
      }
    } else {
      // Check if user exists by email or phone
      if (email) {
        user = await req.prisma.user.findUnique({ where: { email } });
      }
      if (!user && phone) {
        user = await req.prisma.user.findUnique({ where: { phone } });
      }

      if (user) {
        // Link OAuth account to existing user
        await req.prisma.oAuthAccount.create({
          data: {
            userId: user.id,
            provider: provider.toUpperCase(),
            providerId: uid,
          },
        });

        // Update user info
        const updateData = { lastLoginAt: new Date() };
        if (picture && !user.avatar) updateData.avatar = picture;
        if (firstName && !user.firstName) updateData.firstName = firstName;
        if (lastName && !user.lastName) updateData.lastName = lastName;
        if (email && !user.emailVerified && emailVerified) updateData.emailVerified = true;
        if (phone && !user.phoneVerified) updateData.phoneVerified = true;

        user = await req.prisma.user.update({
          where: { id: user.id },
          data: updateData,
        });
      } else {
        // Create new user
        user = await req.prisma.user.create({
          data: {
            email: email || null,
            phone: phone || null,
            firstName: firstName || null,
            lastName: lastName || null,
            avatar: picture || null,
            emailVerified: emailVerified || false,
            phoneVerified: !!phone,
            role: 'CUSTOMER',
            oauthAccounts: {
              create: {
                provider: provider.toUpperCase(),
                providerId: uid,
              },
            },
          },
        });
      }
    }

    // Generate JWT tokens
    const tokens = jwtService.generateTokenPair(user.id, { role: user.role });

    // Create session
    await req.prisma.session.create({
      data: {
        userId: user.id,
        token: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresAt: new Date(Date.now() + 7 * 86400000),
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        deviceInfo: `Firebase ${provider}`,
      },
    });

    // Set cookies
    res.cookie('accessToken', tokens.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 3600000, // 24 hours
    });
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 86400000,
    });

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
        role: user.role,
        emailVerified: user.emailVerified,
        phoneVerified: user.phoneVerified,
      },
      tokens,
      provider,
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

// =============================================================================
// LOCAL EMAIL / PASSWORD AUTH (Dev / test-user bypass — no Firebase needed)
// =============================================================================

/**
 * POST /auth/email/login
 * Accepts email + password, checks passwordHash in DB, returns JWT tokens.
 * Falls back gracefully when no passwordHash is set (Firebase-only accounts).
 */
router.post('/email/login', [
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) throw new AppError('Invalid email or password format', 400);

    const { email, password } = req.body;

    const user = await req.prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      throw new AppError('Invalid credentials', 401);
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new AppError('Invalid credentials', 401);

    if (!user.isActive) throw new AppError('Account is inactive', 403);

    await req.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

    const tokens = jwtService.generateTokenPair(user.id, { role: user.role });
    await req.prisma.session.create({
      data: {
        userId: user.id,
        token: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresAt: new Date(Date.now() + 7 * 86400000),
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        deviceInfo: 'email/password',
      },
    });

    res.cookie('accessToken', tokens.accessToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 24 * 3600000 });
    res.cookie('refreshToken', tokens.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 7 * 86400000 });

    res.json({
      success: true,
      user: { id: user.id, email: user.email, phone: user.phone, firstName: user.firstName, lastName: user.lastName, avatar: user.avatar, role: user.role, emailVerified: user.emailVerified },
      tokens,
      requestId: req.requestId,
    });
  } catch (error) { next(error); }
});

module.exports = router;

