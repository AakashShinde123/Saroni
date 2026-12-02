const jwt = require('jsonwebtoken');
const crypto = require('crypto');

class JWTService {
  constructor() {
    const cfg = require('../config/auth.config').validateAuthConfig();
    this.accessSecret = cfg.accessSecret;
    this.refreshSecret = cfg.refreshSecret || cfg.accessSecret; // refresh flow falls back to access secret when dedicated one is unset
    this.accessExpiry = cfg.accessExpiry;
    this.refreshExpiry = cfg.refreshExpiry;
  }

  generateAccessToken(payload) {
    return jwt.sign(payload, this.accessSecret, { expiresIn: this.accessExpiry, algorithm: 'HS512' });
  }

  generateRefreshToken(payload) {
    return jwt.sign(payload, this.refreshSecret, { expiresIn: this.refreshExpiry, algorithm: 'HS512' });
  }

  generateTokenPair(userId, additionalPayload = {}) {
    const payload = { userId, ...additionalPayload };
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken({ userId }),
      expiresIn: 900000, // 15 minutes
    };
  }

  verifyAccessToken(token) {
    try {
      return { valid: true, payload: jwt.verify(token, this.accessSecret) };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }

  verifyRefreshToken(token) {
    try {
      return { valid: true, payload: jwt.verify(token, this.refreshSecret) };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }

  generateRandomToken(length = 64) {
    return crypto.randomBytes(length).toString('hex');
  }

  generateOTP(length = 6) {
    return Array.from({ length }, () => crypto.randomInt(0, 10)).join('');
  }
}

module.exports = new JWTService();
