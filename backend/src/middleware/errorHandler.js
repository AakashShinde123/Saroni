const logger = require('../utils/logger');

class AppError extends Error {
  constructor(message, statusCode, code = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
  }
}

const errorHandler = (err, req, res, next) => {
  logger.error(err.message);
  
  if (err.code === 'P2002') err = new AppError('Record already exists', 409, 'DUPLICATE');
  if (err.code === 'P2025') err = new AppError('Record not found', 404, 'NOT_FOUND');
  // Prisma connectivity failures (Neon paused/deleted endpoint, local Postgres
  // down, firewall) used to surface as raw 500s with P1001 stacks. Map them to
  // one actionable 503 so the admin panel can show a meaningful message.
  // Any Prisma connectivity failure (not only coded ones) means the DB went
  // away: flip the shared flag so /health degrades immediately, and answer 503.
  if (err && /PrismaClient(Initialization|UnknownRequest)Error/.test(err.name || '')) {
    try { require('../lib/db-state').connected = false; } catch { /* noop */ }
  }
  // Strict instanceof (no `|| Error` fallback): an Error fallback would map
  // EVERY error to 503 DB_UNREACHABLE and mask real bugs.
  const Prisma = require('@prisma/client').Prisma;
  const isInitError = !!(Prisma.PrismaClientInitializationError && err instanceof Prisma.PrismaClientInitializationError);
  if (isInitError || ['P1000', 'P1001', 'P1002', 'P1008', 'P1010', 'P1017'].includes(err.code)) {
    try { require('../lib/db-state').connected = false; } catch { /* noop */ }
    err = new AppError(
      'Database is unreachable. Check DATABASE_URL in backend/.env and run `npm run db:doctor` for a full diagnosis.',
      503,
      'DB_UNREACHABLE'
    );
  }
  // Missing table/column = the DATABASE predates the CURRENT SCHEMA (typical
  // after upgrading the project against an old Neon database). This is NOT
  // "unreachable" — name it correctly and give the one command that heals it.
  if (['P2021', 'P2022'].includes(err.code)) {
    err = new AppError(
      'Schema is out of sync with the database (a table/column is missing). Run `npm run db:sync` inside backend/ to push the current schema — additive and safe.',
      503,
      'SCHEMA_OUT_OF_SYNC'
    );
  }
  // "Cannot read properties of undefined (reading 'findMany')" = the generated
  // Prisma client predates a schema model (e.g. Campaign). Tell the user how to
  // fix it instead of crashing with a TypeError.
  if (err instanceof TypeError && /reading '(find|create|update|delete|upsert|aggregate|count)/.test(err.message || '')) {
    err = new AppError(
      'Prisma client is out of date (a model is missing). Stop the backend and run `npx prisma generate`, then start it again.',
      503,
      'PRISMA_CLIENT_STALE'
    );
  }
  if (err.name === 'JsonWebTokenError') err = new AppError('Invalid token', 401, 'INVALID_TOKEN');
  if (err.name === 'TokenExpiredError') err = new AppError('Token expired', 401, 'TOKEN_EXPIRED');
  
  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Internal server error';
  
  res.status(statusCode).json({
    success: false,
    error: message,
    code: err.code || 'SERVER_ERROR',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
module.exports.AppError = AppError;
