const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { verifyAdminToken, requireRole } = require('../middleware/admin.middleware');
const { signAdminToken, authDiagnostics } = require('../config/auth.config');
const logger = require('../utils/logger');

const router = express.Router();

// Admin token expiry is centralized in auth.config (JWT_ADMIN_EXPIRY || JWT_ACCESS_EXPIRY || '1d').
// Previously this file defaulted to 7d, diverging from the customer token policy.

// Admin Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const user = await req.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!['SUPER_ADMIN', 'ADMIN', 'MANAGER'].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated. Contact administrator.',
      });
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Update last login
    await req.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = signAdminToken({
      userId: user.id, email: user.email, role: user.role,
    });

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Admin login error:', error);
    // Tagged codes let the frontend show an actionable message instead of a
    // generic "server temporarily unavailable" for configuration failures.
    const misconfigured = /JWT|secret|config/i.test(error.message || '');
    res.status(500).json({
      success: false,
      code: misconfigured ? 'AUTH_MISCONFIGURED' : 'LOGIN_INTERNAL_ERROR',
      message: misconfigured
        ? 'Authentication is misconfigured on the server: JWT secret missing or invalid. Check the backend environment (JWT_ACCESS_SECRET).'
        : 'Login failed. Please try again.',
    });
  }
});

// Verify Token & Get Current Admin
router.get('/me', verifyAdminToken, async (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

// Refresh Token
router.post('/refresh', verifyAdminToken, async (req, res) => {
  try {
    // Signed through the centralized config (same secret that verification uses).
    const token = signAdminToken({
      userId: req.user.id, email: req.user.email, role: req.user.role,
    });

    res.json({
      success: true,
      token,
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(500).json({
      success: false,
      message: 'Token refresh failed.',
    });
  }
});

// Forgot Password - Send Reset Link
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required.',
      });
    }

    const user = await req.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    // Always return success to prevent email enumeration
    if (!user || !['SUPER_ADMIN', 'ADMIN', 'MANAGER'].includes(user.role)) {
      return res.json({
        success: true,
        message: 'If your email exists in our system, you will receive a password reset link.',
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await req.prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiry,
      },
    });

    // Reset delivery: in production this must go through an email provider.
    // The token is never logged (PII / credential leak prevention).
    if (process.env.NODE_ENV === 'development') {
      logger.debug(`Admin password reset link generated for ${email}`);
    }

    res.json({
      success: true,
      message: 'If your email exists in our system, you will receive a password reset link.',
      // Remove this in production:
      devToken: process.env.NODE_ENV === 'development' ? resetToken : undefined,
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Password reset request failed.',
    });
  }
});

// Reset Password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password, confirmPassword } = req.body;

    if (!token || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Token, password, and password confirmation are required.',
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.',
      });
    }

    const user = await req.prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gt: new Date() },
      },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await req.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    res.json({
      success: true,
      message: 'Password reset successful. You can now login with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Password reset failed.',
    });
  }
});

// Change Password (for logged-in admins)
router.post('/change-password', verifyAdminToken, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required.',
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New passwords do not match.',
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.',
      });
    }

    const user = await req.prisma.user.findUnique({
      where: { id: req.user.id },
    });

    const isValidPassword = await bcrypt.compare(currentPassword, user.passwordHash);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await req.prisma.user.update({
      where: { id: req.user.id },
      data: { passwordHash: hashedPassword },
    });

    res.json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Password change failed.',
    });
  }
});

// Logout (optional - mostly client-side)
router.post('/logout', verifyAdminToken, async (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
});

module.exports = router;
