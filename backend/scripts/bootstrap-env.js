#!/usr/bin/env node
/**
 * bootstrap-env — one-time, idempotent backend/.env generator.
 *
 * WHY THIS EXISTS (root cause of the recurring admin-login failure):
 * backend/.env is gitignored, so every rebuilt environment (fresh clone, recycled
 * sandbox, new deploy) starts WITHOUT it. Historically the server then crashed on
 * JWT signing ("secretOrPrivateKey must have a value") or refused to boot, and the
 * admin UI reported "The server is temporarily unavailable."
 *
 * GUARANTEES:
 * - Creates backend/.env ONLY if the file does not already exist (idempotent).
 * - Secrets are generated once with crypto.randomBytes and PERSISTED to the file.
 *   Restarts never regenerate → tokens stay valid across restarts.
 * - Secret values are written only to the file. Never logged, never echoed.
 * - If DATABASE_URL exists in the ambient environment (platform-provided), it is
 *   reused instead of generating a placeholder.
 *
 * Usage: npm run bootstrap:env   (also wired into prestart/predev)
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const envPath = path.join(__dirname, '..', '.env');
const examplePath = path.join(__dirname, '..', '.env.example');

function randomSecret(bytes = 48) {
  return crypto.randomBytes(bytes).toString('hex');
}

function readExampleKeys() {
  if (!fs.existsSync(examplePath)) return [];
  return fs
    .readFileSync(examplePath, 'utf8')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => l.split('=')[0]);
}

if (fs.existsSync(envPath)) {
  // Idempotent: never overwrite, never regenerate secrets.
  console.log('[bootstrap-env] backend/.env already exists — leaving it untouched.');
  process.exit(0);
}

const lines = [];
lines.push('# backend/.env — generated ONCE by scripts/bootstrap-env.js');
lines.push('# Secrets below were generated at bootstrap and are PERSISTED. Do not commit this file.');
lines.push('# On managed platforms (Railway etc.), prefer setting these in the platform environment;');
lines.push('# this file is the self-healing fallback so auth can never be bricked by a missing env.');
lines.push('');
lines.push(`NODE_ENV=${process.env.NODE_ENV === 'production' ? 'production' : 'development'}`);
lines.push(`PORT=${process.env.PORT || 4000}`);
lines.push(`API_VERSION=v1`);
lines.push('');
// Database: reuse platform-provided DATABASE_URL, an explicit BOOTSTRAP_DATABASE_URL,
// or the --database-url argument; otherwise point at local Postgres.
const argUrl = process.argv.find((a) => a.startsWith('--database-url='));
const dbUrl = process.env.DATABASE_URL || process.env.BOOTSTRAP_DATABASE_URL || (argUrl && argUrl.split('=')[1]) || 'postgresql://postgres@127.0.0.1:5432/saroni';
lines.push(`DATABASE_URL=${dbUrl}`);
lines.push('');
lines.push(`JWT_ACCESS_SECRET=${randomSecret()}`);
lines.push(`JWT_REFRESH_SECRET=${randomSecret()}`);
lines.push('JWT_ACCESS_EXPIRY=1d');
lines.push('JWT_REFRESH_EXPIRY=30d');
lines.push(`COOKIE_SECRET=${randomSecret(32)}`);
lines.push(`CREDENTIALS_ENCRYPTION_KEY=${randomSecret(32)}`);
lines.push('');
lines.push('FRONTEND_URL=http://localhost:3000');
lines.push('APP_URL=http://localhost:3000');
lines.push('LOG_LEVEL=info');

fs.writeFileSync(envPath, lines.join('\n') + '\n', { mode: 0o600 });
console.log('[bootstrap-env] backend/.env created with fresh persisted secrets (JWT/cookie/encryption).');
console.log('[bootstrap-env] Reminder: configure DATABASE_URL for your database and restart the server.');

// Surface the .env.example keys so operators notice anything not covered above.
const known = new Set([
  'NODE_ENV', 'PORT', 'API_VERSION', 'DATABASE_URL', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET',
  'JWT_ACCESS_EXPIRY', 'JWT_REFRESH_EXPIRY', 'COOKIE_SECRET', 'CREDENTIALS_ENCRYPTION_KEY',
  'FRONTEND_URL', 'APP_URL', 'LOG_LEVEL',
]);
const extra = readExampleKeys().filter((k) => !known.has(k));
if (extra.length) {
  console.log(`[bootstrap-env] Optional vars not included (see .env.example): ${extra.slice(0, 12).join(', ')}${extra.length > 12 ? ' …' : ''}`);
}
