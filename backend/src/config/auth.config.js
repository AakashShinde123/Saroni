/**
 * Centralized authentication configuration (spec V2 §1.3).
 * Single source of truth for JWT signing/verification across admin and customer auth.
 *
 * Rules enforced here:
 * - Environment must be loaded (dotenv in server.js) BEFORE any module that uses this config.
 * - Startup validation: throws a clear configuration error if mandatory secrets are missing.
 * - No random secret generation per restart (that would invalidate every token on reboot).
 * - No hardcoded secrets. JWT_SECRET is accepted only as an intentional legacy fallback.
 */
const crypto = require('crypto');

let cachedConfig = null;

function requiredSecret() {
  // JWT_ACCESS_SECRET is the canonical name; JWT_SECRET kept ONLY as legacy fallback.
  const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(
      'FATAL: JWT_ACCESS_SECRET (or legacy JWT_SECRET) is not set.\n' +
      'Fix: copy backend/.env.example to backend/.env and set real secrets.\n' +
      'Generate one with: openssl rand -hex 48'
    );
  }
  if (secret.length < 32) {
    throw new Error('FATAL: JWT secret is too weak (min 32 chars). Generate with: openssl rand -hex 48');
  }
  return secret;
}

/** Validate once at startup — always returns the FULL config (memoized). */
function validateAuthConfig() {
  if (cachedConfig) return cachedConfig;
  const accessSecret = requiredSecret();
  const refreshSecret = process.env.JWT_REFRESH_SECRET || accessSecret; // optional: falls back to access secret
  cachedConfig = {
    accessSecret,
    refreshSecret,
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || '1d',
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '30d',
    cookieSecretPresent: Boolean(process.env.COOKIE_SECRET),
  };
  return cachedConfig;
}

/** Sign with the SAME secret verification uses. */
function signToken(payload, options = {}) {
  return require('jsonwebtoken').sign(payload, requiredSecret(), {
    expiresIn: process.env.JWT_ACCESS_EXPIRY || '1d',
    ...options,
  });
}

/** Verify with the SAME secret signing uses. */
function verifyToken(token) {
  return require('jsonwebtoken').verify(token, requiredSecret());
}

/** Constant-time string compare for token/webhook material. */
function safeEqual(a, b) {
  const ba = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

module.exports = { validateAuthConfig, signToken, verifyToken, requiredSecret, safeEqual };
