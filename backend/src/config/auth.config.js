/**
 * Centralized authentication configuration (spec V2 §1.3, hardened per MASTER_REAUDIT 2026-12-02).
 * Single source of truth for JWT signing/verification across admin and customer auth.
 *
 * Rules enforced here:
 * - Environment must be loaded (dotenv in server.js) BEFORE any module that uses this config.
 * - Startup validation: throws a clear configuration error if mandatory secrets are missing.
 * - No random secret generation per restart (that would invalidate every token on reboot).
 *   One-time bootstrap generation is handled by scripts/bootstrap-env.js and is idempotent:
 *   it creates backend/.env ONLY when the file does not exist, then persists.
 * - No hardcoded secrets. JWT_SECRET is accepted only as an intentional legacy fallback.
 * - JWT_REFRESH_SECRET is REQUIRED in production; in development it falls back to the
 *   access secret with a loud startup warning (see diagnostics.warnings).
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
      'Generate one with: openssl rand -hex 48\n' +
      'Or run: npm run bootstrap:env  (creates backend/.env once, idempotent)'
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

  const warnings = [];
  const isProduction = process.env.NODE_ENV === 'production';
  let refreshSecret = process.env.JWT_REFRESH_SECRET;
  if (!refreshSecret) {
    if (isProduction) {
      // Divergent refresh secret is a hard requirement in production: sharing the
      // access secret means a leaked access token also forges refresh tokens.
      throw new Error(
        'FATAL (production): JWT_REFRESH_SECRET is not set.\n' +
        'Set a distinct secret (openssl rand -hex 48) in the deployment environment.'
      );
    }
    refreshSecret = accessSecret;
    warnings.push('JWT_REFRESH_SECRET missing in development — falling back to JWT_ACCESS_SECRET. Set it before production.');
  } else if (refreshSecret === accessSecret) {
    warnings.push('JWT_REFRESH_SECRET equals the access secret — set a distinct value before production.');
  }

  if (!process.env.COOKIE_SECRET) {
    warnings.push('COOKIE_SECRET not set — cookies are unsigned. Set it for defense in depth.');
  }

  cachedConfig = {
    accessSecret,
    refreshSecret,
    // Unified token policy: customer and admin access tokens share one expiry.
    // (Previously admin-auth.routes.js defaulted to 7d while customers got 1d.)
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || '1d',
    adminAccessExpiry: process.env.JWT_ADMIN_EXPIRY || process.env.JWT_ACCESS_EXPIRY || '1d',
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '30d',
    cookieSecretPresent: Boolean(process.env.COOKIE_SECRET),
    envFilePresent: true, // .env was loaded if we got here through server.js with dotenv
    warnings,
  };
  return cachedConfig;
}

/** Sign with the SAME secret verification uses. */
function signToken(payload, options = {}) {
  const cfg = validateAuthConfig();
  const expiresIn = options.expiresIn || cfg.accessExpiry;
  const { expiresIn: _ignored, ...rest } = options;
  return require('jsonwebtoken').sign(payload, cfg.accessSecret, { expiresIn, ...rest });
}

/** Sign an admin access token (uses the unified admin expiry). */
function signAdminToken(payload, options = {}) {
  const cfg = validateAuthConfig();
  const expiresIn = options.expiresIn || cfg.adminAccessExpiry;
  const { expiresIn: _ignored, ...rest } = options;
  return require('jsonwebtoken').sign(payload, cfg.accessSecret, { expiresIn, ...rest });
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

/** Startup diagnostics: booleans and warnings only — never secret values. */
function authDiagnostics() {
  const cfg = validateAuthConfig();
  return {
    accessSecretPresent: true,
    refreshSecretDistinct: cfg.refreshSecret !== cfg.accessSecret,
    accessExpiry: cfg.accessExpiry,
    adminAccessExpiry: cfg.adminAccessExpiry,
    refreshExpiry: cfg.refreshExpiry,
    cookieSecretPresent: cfg.cookieSecretPresent,
    nodeEnv: process.env.NODE_ENV || 'development',
    warnings: cfg.warnings,
  };
}

module.exports = { validateAuthConfig, signToken, signAdminToken, verifyToken, requiredSecret, safeEqual, authDiagnostics };
