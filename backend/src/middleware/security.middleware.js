/**
 * SECURITY MIDDLEWARE
 * Welnaceuticals
 * 
 * Features:
 * - CSRF Protection
 * - Request ID Tracking
 * - Sentry Error Monitoring
 */

const crypto = require('crypto');

/**
 * Request ID Middleware
 * Adds unique request ID for tracking and logging
 */
const requestId = (req, res, next) => {
  const id = req.headers['x-request-id'] || `req_${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
  req.requestId = id;
  res.setHeader('X-Request-ID', id);
  next();
};

/**
 * CSRF Token Generation
 */
const generateCsrfToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * CSRF Protection Middleware
 * Validates CSRF tokens for state-changing requests
 */
const csrfProtection = (req, res, next) => {
  // Skip for safe methods
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // Skip for API requests with Bearer tokens (they're already protected)
  if (req.headers.authorization?.startsWith('Bearer ')) {
    return next();
  }

  // Skip for webhooks (they use signature verification)
  if (req.path.startsWith('/webhooks')) {
    return next();
  }

  // For cookie-based auth, validate CSRF token
  const csrfToken = req.headers['x-csrf-token'] || req.body._csrf;
  const sessionCsrf = req.cookies['csrf-token'];

  if (!csrfToken || !sessionCsrf || csrfToken !== sessionCsrf) {
    return res.status(403).json({
      success: false,
      error: 'Invalid CSRF token',
      code: 'CSRF_ERROR',
      requestId: req.requestId
    });
  }

  next();
};

/**
 * CSRF Token Endpoint Middleware
 * Sets CSRF token in cookie and returns it
 */
const setCsrfToken = (req, res, next) => {
  if (!req.cookies['csrf-token']) {
    const token = generateCsrfToken();
    res.cookie('csrf-token', token, {
      httpOnly: false, // JS needs to read this
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });
    req.csrfToken = token;
  } else {
    req.csrfToken = req.cookies['csrf-token'];
  }
  next();
};

/**
 * Sentry Error Tracking Configuration
 */
const initSentry = (app) => {
  const Sentry = require('@sentry/node');
  
  if (!process.env.SENTRY_DSN) {
    console.log('⚠️  Sentry DSN not configured. Error tracking disabled.');
    return { Sentry: null, handlers: {} };
  }

  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
    release: process.env.npm_package_version || '1.0.0',
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    beforeSend(event, hint) {
      // Scrub sensitive data
      if (event.request) {
        delete event.request.cookies;
        if (event.request.headers) {
          delete event.request.headers.authorization;
          delete event.request.headers.cookie;
        }
      }
      return event;
    },
  });

  console.log('✅ Sentry error tracking initialized');

  // Build handlers safely - API may differ across Sentry SDK versions
  const handlers = {};
  try {
    if (Sentry.Handlers) {
      handlers.requestHandler = Sentry.Handlers.requestHandler();
      handlers.tracingHandler = Sentry.Handlers.tracingHandler();
      handlers.errorHandler = Sentry.Handlers.errorHandler({
        shouldHandleError(error) {
          return error.status >= 400;
        },
      });
    }
  } catch (e) {
    console.warn('Sentry Handlers API not available, using basic error capture');
  }

  return { Sentry, handlers };
};

/**
 * Security Headers Middleware
 * Additional security headers beyond helmet
 */
const securityHeaders = (req, res, next) => {
  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');
  
  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  
  // Enable XSS filter
  res.setHeader('X-XSS-Protection', '1; mode=block');
  
  // Referrer policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Permissions policy
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=(self)');
  
  // Keep API responses and private uploads out of search indexes
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }
  
  next();
};

/**
 * Hotlink protection for /uploads — blocks third-party sites embedding the
 * store's private media. Controlled by HOTLINK_PROTECTION env flag (off by
 * default so local dev and first-party apps keep working).
 * NOTE: robots.txt is a crawler courtesy, not a security boundary — this
 * middleware plus auth, rate limits and signed Cloudinary delivery are the
 * actual enforcement layers.
 */
const hotlinkProtection = (req, res, next) => {
  if (process.env.HOTLINK_PROTECTION !== 'true' || !req.path.startsWith('/uploads')) {
    return next();
  }
  const referer = req.get('referer') || '';
  if (!referer) return next(); // direct navigation / curl without referer stays allowed
  try {
    const host = new URL(referer).hostname;
    const allowed = (process.env.HOTLINK_ALLOWED_HOSTS || 'localhost,127.0.0.1')
      .split(',').map((h) => h.trim()).filter(Boolean);
    if (allowed.some((h) => host === h || host.endsWith(`.${h}`))) return next();
  } catch {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Hotlinking is not allowed.' });
};

/**
 * Request Logging Middleware
 */
const requestLogger = (logger) => (req, res, next) => {
  const start = Date.now();
  
  // Attach logger to request
  req.logger = logger;
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('User-Agent')?.substring(0, 100),
    };
    
    if (res.statusCode >= 400) {
      logger.warn('Request failed', logData);
    } else if (duration > 1000) {
      logger.warn('Slow request', logData);
    } else {
      logger.info('Request completed', logData);
    }
  });
  
  next();
};

/**
 * IP Rate Limiting by endpoint
 */
const createEndpointRateLimiter = (rateLimit) => ({
  // Strict limit for auth endpoints
  auth: rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // 10 requests per window
    message: { success: false, error: 'Too many auth attempts', code: 'RATE_LIMITED' },
    standardHeaders: true,
    legacyHeaders: false,
  }),

  // Standard API limit
  api: rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { success: false, error: 'Too many requests', code: 'RATE_LIMITED' },
    standardHeaders: true,
    legacyHeaders: false,
  }),

  // More permissive limit for admin routes (image uploads, bulk operations)
  admin: rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500, // 500 requests per 15 minutes for admin
    message: { success: false, error: 'Too many admin requests', code: 'RATE_LIMITED' },
    standardHeaders: true,
    legacyHeaders: false,
  }),

  // Relaxed limit for static/public
  public: rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    message: { success: false, error: 'Too many requests', code: 'RATE_LIMITED' },
  }),

  // AI endpoints (expensive)
  ai: rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 20, // 20 AI requests per hour
    message: { success: false, error: 'AI rate limit exceeded', code: 'AI_RATE_LIMITED' },
  }),
});

module.exports = {
  securityHeaders,
  hotlinkProtection,
  requestId,
  csrfProtection,
  setCsrfToken,
  generateCsrfToken,
  initSentry,
  securityHeaders,
  requestLogger,
  createEndpointRateLimiter,
};
