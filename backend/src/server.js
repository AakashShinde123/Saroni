/**
 * WELNACEUTICALS API SERVER
 * Saroni Wellness
 * 
 * Enhanced Security Features:
 * - Request ID Tracking
 * - CSRF Protection
 * - Sentry Error Monitoring
 * - Endpoint-specific Rate Limiting
 * - AI Facial Diagnosis
 */

require('dotenv').config();

// Fail fast with a clear configuration error if auth secrets are missing (spec V2 §1.3)
const { validateAuthConfig, authDiagnostics } = require('./config/auth.config');
validateAuthConfig();

// Startup auth banner: booleans/warnings only — never secret values.
// Makes environment misconfiguration visible in deploy logs at a glance.
(function logAuthBanner() {
  const d = authDiagnostics();
  console.log('[auth] configuration OK — '
    + `env=${d.nodeEnv}, adminTokenExpiry=${d.adminAccessExpiry}, customerTokenExpiry=${d.accessExpiry}, `
    + `refreshSecretDistinct=${d.refreshSecretDistinct}, cookieSecret=${d.cookieSecretPresent}`);
  d.warnings.forEach((w) => console.warn('[auth] WARNING: ' + w));
})();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const { PrismaClient } = require('@prisma/client');
const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');
const {
  requestId,
  csrfProtection,
  setCsrfToken,
  initSentry,
  securityHeaders,
  hotlinkProtection,
  requestLogger,
  createEndpointRateLimiter,
} = require('./middleware/security.middleware');

// Routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const productRoutes = require('./routes/product.routes');
const categoryRoutes = require('./routes/category.routes');
const cartRoutes = require('./routes/cart.routes');
const orderRoutes = require('./routes/order.routes');
const paymentRoutes = require('./routes/payment.routes');
const reviewRoutes = require('./routes/review.routes');
const aiRoutes = require('./routes/ai.routes');
const adminRoutes = require('./routes/admin.routes');
const adminAuthRoutes = require('./routes/admin-auth.routes');
const webhookRoutes = require('./routes/webhook.routes');
const diagnosisRoutes = require('./routes/diagnosis.routes');
const medicalRoutes = require('./routes/medical.routes');
const billingRoutes = require('./routes/billing.routes');
const callCenterRoutes = require('./routes/call-center.routes');
const marketingRoutes = require('./routes/marketing.routes');
const chatbotRoutes = require('./routes/chatbot.routes');
const integrationsRoutes = require('./routes/integrations.routes');
const faceReadingRoutes = require('./routes/face-reading.routes');
const settingsRoutes = require('./routes/settings.routes');
const returnRoutes = require('./routes/return.routes');
const supportRoutes = require('./routes/support.routes');
const mediaRoutes = require('./routes/media.routes');
const designRoutes = require('./routes/design.routes');
const shippingRoutes = require('./routes/shipping.routes');
const gokwikRoutes = require('./routes/gokwik.routes');
const campaignRoutes = require('./routes/campaigns.routes');
const floatingVideoRoutes = require('./routes/floatingvideo.routes');

// Backward compatibility: some deployments referenced `callcenterRoutes` and `/callcenter`
// Ensure both variable name and path variants work without crashing.
const callcenterRoutes = callCenterRoutes;

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 4000;

// Trust proxy for Railway/cloud deployments (fixes rate-limit X-Forwarded-For error)
app.set('trust proxy', 1);
const API = `/api/${process.env.API_VERSION || 'v1'}`;

// ========================================
// SENTRY ERROR MONITORING
// ========================================
const { Sentry, handlers: sentryHandlers } = initSentry(app);

// Sentry request handler (must be first)
if (sentryHandlers.requestHandler) {
  app.use(sentryHandlers.requestHandler);
}

// ========================================
// SECURITY MIDDLEWARE
// ========================================

// Request ID for tracking
app.use(requestId);

// Request logging
app.use(requestLogger(logger));

// Security headers (helmet + custom)
app.use(helmet({ 
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      scriptSrc: ["'self'"],
    },
  },
}));
app.use(securityHeaders);
app.use(hotlinkProtection);

// CORS - allow Railway production domains, custom domains, and localhost
const defaultOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'https://welnaceuticals-production.up.railway.app',
  'https://welnaceuticals.in',
  'https://www.welnaceuticals.in',
  'https://saroni.life',
  'https://www.saroni.life',
];
const corsOrigins = process.env.CORS_ORIGINS?.split(',') || defaultOrigins;
app.use(cors({
  origin: corsOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Request-ID'],
}));

// Create endpoint-specific rate limiters
const rateLimiters = createEndpointRateLimiter(rateLimit);

// Body parsing
app.use(express.json({ limit: '10mb', verify: (req, res, buf) => { req.rawBody = buf; } }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(process.env.COOKIE_SECRET));
app.use(compression());

// CSRF Token setup
app.use(setCsrfToken);

// Attach Prisma & Logger
app.use((req, res, next) => { 
  req.prisma = prisma; 
  req.logger = logger;
  next(); 
});

// ========================================
// HEALTH & CSRF ENDPOINTS
// ========================================

// Public landing (useful for PaaS root checks)
app.get('/', (req, res) => {
  res.status(200).send(`<!doctype html>
  <html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>Welnaceuticals API</title>
      <style>
        body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; background:#0b0b12; color:#e9e9f1; display:flex; align-items:center; justify-content:center; min-height:100vh; }
        .card { background:#141420; border:1px solid #2b2b3a; border-radius:12px; padding:24px; max-width:720px; box-shadow:0 6px 24px rgba(0,0,0,0.35); }
        h1 { margin:0 0 8px; font-size:24px; }
        code { background:#1c1c2a; padding:2px 6px; border-radius:6px; }
        a { color:#7cc6ff; text-decoration:none; }
        a:hover { text-decoration:underline; }
        ul { margin:12px 0 0; padding-left:18px; }
      </style>
    </head>
    <body>
      <div class="card">
        <h1>🌿 Welnaceuticals API is running</h1>
        <p>Org: Saroni Wellness</p>
        <p>
          Health: <a href="/health">/health</a> · Base API: <code>${API}</code>
        </p>
        <ul>
          <li>Auth: <code>${API}/auth</code></li>
          <li>Products: <code>${API}/products</code></li>
          <li>Orders: <code>${API}/orders</code></li>
          <li>Payments: <code>${API}/payments</code></li>
        </ul>
      </div>
    </body>
  </html>`);
});

app.get('/health', (req, res) => res.json({ 
  status: dbState.connected ? 'healthy' : 'degraded', 
  database: dbState.connected ? 'up' : 'unreachable',
  dbHint: dbState.connected ? undefined : 'Run `npm run db:doctor` inside backend/ for a diagnosis.',
  timestamp: new Date().toISOString(), 
  org: 'Saroni Wellness',
  requestId: req.requestId,
  features: {
    aiDiagnosis: true,
    aiConsultant: true,
    facialAnalysis: true,
  }
}));

// CSRF Token endpoint
app.get(`${API}/csrf-token`, (req, res) => {
  res.json({ 
    success: true, 
    csrfToken: req.csrfToken,
    requestId: req.requestId,
  });
});

// ========================================
// API ROUTES
// ========================================

// Auth routes (stricter rate limit)
app.use(`${API}/auth`, rateLimiters.auth, authRoutes);

// Public routes (relaxed limit)
app.use(`${API}/products`, rateLimiters.public, productRoutes);
app.use(`${API}/categories`, rateLimiters.public, categoryRoutes);

// Protected routes (standard limit)
app.use(`${API}/users`, rateLimiters.api, userRoutes);
app.use(`${API}/cart`, rateLimiters.api, cartRoutes);
app.use(`${API}/orders`, rateLimiters.api, orderRoutes);
app.use(`${API}/payments`, rateLimiters.api, paymentRoutes);
app.use(`${API}/reviews`, rateLimiters.api, reviewRoutes);
app.use(`${API}/admin/auth`, rateLimiters.api, adminAuthRoutes);
app.use(`${API}/admin`, rateLimiters.admin, adminRoutes); // More permissive for image uploads

// AI routes (expensive - stricter limit)
app.use(`${API}/ai`, rateLimiters.ai, aiRoutes);
app.use(`${API}/diagnosis`, rateLimiters.ai, diagnosisRoutes);
app.use(`${API}/medical`, rateLimiters.ai, medicalRoutes);
app.use(`${API}/billing`, rateLimiters.api, billingRoutes);
app.use(`${API}/call-center`, rateLimiters.api, callCenterRoutes);
// Support non-hyphenated path variant used by older deployments
app.use(`${API}/callcenter`, rateLimiters.api, callcenterRoutes);
app.use(`${API}/marketing`, rateLimiters.api, marketingRoutes);
app.use(`${API}/chatbot`, chatbotRoutes); // No rate limit for webhooks
app.use(`${API}/integrations`, rateLimiters.api, integrationsRoutes);
app.use(`${API}/face-reading`, rateLimiters.ai, faceReadingRoutes);
app.use(`${API}/settings`, rateLimiters.api, settingsRoutes);
app.use(`${API}/returns`, rateLimiters.api, returnRoutes);
app.use(`${API}/support`, rateLimiters.api, supportRoutes);
app.use(`${API}/media`, rateLimiters.public, mediaRoutes);
app.use(`${API}/design`, rateLimiters.public, designRoutes);
app.use(`${API}/shipping`, rateLimiters.api, shippingRoutes);
app.use(`${API}/payments/gokwik`, rateLimiters.api, gokwikRoutes);
app.use(`${API}/campaigns`, rateLimiters.public, campaignRoutes);
app.use(`${API}/promo-video`, rateLimiters.public, floatingVideoRoutes);
// Shiprocket webhook: public path, token-verified inside the router
app.use('/webhooks/shiprocket', shippingRoutes);


// Webhooks (no rate limit - signature verified)
app.use('/webhooks', webhookRoutes);

// Static uploads
app.use('/uploads', express.static('uploads'));

// ========================================
// ERROR HANDLING
// ========================================

// 404
app.use((req, res) => res.status(404).json({ 
  success: false, 
  error: 'Not found',
  requestId: req.requestId,
}));

// Sentry error handler (before custom error handler)
if (sentryHandlers.errorHandler) {
  app.use(sentryHandlers.errorHandler);
}

// Custom error handler
app.use(errorHandler);

// ========================================
// SERVER STARTUP
// ========================================

// Tracks DB connectivity for /health (shared with errorHandler — see src/lib/db-state.js).
const dbState = require('./lib/db-state');

const maskHost = (url) => {
  try { return new URL(url.replace('postgresql://', 'http://')).host; }
  catch { return '(unparsed)'; }
};

const start = async () => {
  // Try to connect, but DO NOT exit when the database is down (Neon free tier
  // pauses/deletes endpoints; the API should still boot and return clean 503s
  // instead of crash-looping). /health reports degraded state.
  dbState.host = maskHost(process.env.DATABASE_URL || '');
  try {
    await prisma.$connect();
    dbState.connected = true;
    logger.info('✅ Database connected');
  } catch (dbError) {
    logger.error('⚠️  DATABASE UNREACHABLE — booting anyway; DB-backed routes return 503 until it is reachable.');
    logger.error(`   Host: ${dbState.host}`);
    logger.error('   Run `npm run db:doctor` inside backend/ for a full diagnosis.');
  }

  try {
    const server = app.listen(PORT, '0.0.0.0', () => {
      logger.info(`
╔═══════════════════════════════════════════════════════════════╗
║  🌿 WELNACEUTICALS API SERVER v4.0                            ║
║  Saroni Wellness                        ║
╠═══════════════════════════════════════════════════════════════╣
║  Port: ${PORT}                                                   ║
║  Listening on: 0.0.0.0:${PORT}                             ║
║  API: ${API}                                               ║
╠═══════════════════════════════════════════════════════════════╣
║  🔒 Security Features:                                        ║
║     ✓ Request ID Tracking                                     ║
║     ✓ CSRF Protection                                         ║
║     ✓ OTP Hashing (bcrypt)                                    ║
║     ✓ AES-256 PHI Encryption (HIPAA/GDPR)                    ║
║     ✓ Endpoint Rate Limiting                                  ║
║     ✓ ${Sentry ? 'Sentry Error Monitoring' : 'Sentry (configure SENTRY_DSN)'}                           ║
╠═══════════════════════════════════════════════════════════════╣
║  🤖 AI Features:                                              ║
║     ✓ AI Health Consultant                                    ║
║     ✓ AI Dermatologist (Skin Analysis)                        ║
║     ✓ AI Medical Report Analysis                              ║
║     ✓ Facial Phenotype Screening                              ║
╠═══════════════════════════════════════════════════════════════╣
║  📞 Call Center Integration:                                  ║
║     ✓ Exotel (Voice & SMS)                                    ║
║     ✓ WATI (WhatsApp Business)                                ║
║     ✓ Knowlarity (IVR)                                        ║
║     ✓ Freshdesk (Ticketing)                                   ║
╠═══════════════════════════════════════════════════════════════╣
║  🧾 Financial & Billing:                                      ║
║     ✓ GST Compliance (India)                                  ║
║     ✓ Multi-Currency Support                                  ║
║     ✓ E-Invoice Generation                                    ║
║     ✓ International Invoicing                                 ║
╚═══════════════════════════════════════════════════════════════╝
      `);
    });

    // Handle server errors
    server.on('error', (err) => {
      logger.error('Server error:', err);
      if (Sentry) Sentry.captureException(err);
    });
  } catch (error) {
    logger.error('Failed to start:', error);
    if (Sentry) Sentry.captureException(error);
    process.exit(1);
  }

  // Watchdog: retry the DB connection every 30 s so the API recovers on its own
  // when Neon wakes up / local Postgres comes back, without a restart.
  setInterval(async () => {
    if (dbState.connected) return;
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbState.connected = true;
      logger.info('✅ Database connection recovered');
    } catch { /* stay degraded, retry in 30 s */ }
  }, 30000).unref();
};

// Graceful shutdown
const shutdown = async (signal) => {
  logger.info(`${signal} received, shutting down gracefully`);
  await prisma.$disconnect();
  process.exit(0);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

start();
module.exports = app;
