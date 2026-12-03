/**
 * DATABASE DOCTOR — run: npm run db:doctor  (inside backend/)
 * Diagnoses the "Can't reach database server" (P1001) class of failures:
 * missing .env, unparsable DATABASE_URL, TCP unreachable, stale Prisma client,
 * empty schema. Prints exact fix commands. Exits 0 when everything is healthy.
 */
require('dotenv')?.config ? null : null;
try { require('dotenv').config(); } catch { /* dotenv optional */ }

const net = require('net');
const { execSync } = require('child_process');
const fs = require('fs');

const c = (t) => process.stdout.isTTY ? `\x1b[${t}m` : '';
const GREEN = c('32'), RED = c('31'), YELLOW = c('33'), BOLD = c('1'), OFF = c('0');
const ok = (m) => console.log(`  ${GREEN}✔${OFF} ${m}`);
const bad = (m) => console.log(`  ${RED}✘${OFF} ${m}`);
const warn = (m) => console.log(`  ${YELLOW}▲${OFF} ${m}`);
const head = (m) => console.log(`\n${BOLD}${m}${OFF}`);

function parseUrl(url) {
  try {
    const u = new URL(url.replace(/^postgresql:\/\//, 'http://'));
    return { host: u.hostname, port: Number(u.port || 5432), db: u.pathname.replace('/', ''), isLocal: ['localhost', '127.0.0.1', '::1'].includes(u.hostname) };
  } catch { return null; }
}

async function tcpPing(host, port, ms = 8000) {
  return new Promise((resolve) => {
    const s = net.connect({ host, port, timeout: ms });
    const done = (r) => { try { s.destroy(); } catch {} resolve(r); };
    s.on('connect', () => done(true));
    s.on('timeout', () => done(false));
    s.on('error', () => done(false));
  });
}

(async () => {
  console.log(`${BOLD}🌿 Welnaceuticals DB Doctor${OFF}`);
  const envPath = fs.existsSync('.env');
  head('1) Environment');
  if (!envPath) {
    bad('backend/.env missing — run: npm run bootstrap:env');
  } else {
    ok('backend/.env found');
  }
  const url = process.env.DATABASE_URL;
  const parsed = url ? parseUrl(url) : null;
  if (!url) {
    bad('DATABASE_URL is not set — add it to backend/.env');
  } else if (!parsed) {
    bad('DATABASE_URL is not a valid postgres:// URL');
  } else {
    ok(`DATABASE_URL → ${parsed.host}:${parsed.port}/${parsed.db}${parsed.isLocal ? ' (local)' : ' (cloud)'}`);
    if (!parsed.isLocal && !/sslmode=require/.test(url)) {
      warn('cloud URL without sslmode=require — append &sslmode=require (and &pgbouncer=true when using a Neon *pooler* host)');
    }
    if (parsed.isLocal) {
      warn('local DB — make sure Postgres is running: docker compose up -d postgres  (from the repo root)');
    } else if (/(pooler|neon)/.test(parsed.host)) {
      warn('Neon pooled endpoint — migrations (db push/migrate) must use the DIRECT (non-pooler) host');
    }
  }

  head('2) Network reachability');
  if (parsed) {
    const up = await tcpPing(parsed.host, parsed.port);
    if (up) ok(`TCP ${parsed.host}:${parsed.port} reachable`);
    else {
      bad(`TCP ${parsed.host}:${parsed.port} NOT reachable — this is Prisma error P1001`);
      if (parsed.isLocal) {
        console.log('     fix: docker compose up -d postgres   # repo root');
        console.log('     then: npm run db:setup               # inside backend/');
      } else if (/neon/.test(parsed.host)) {
        console.log('     Neon checks, in order:');
        console.log('     a. console.neon.tech → is the project/branch ACTIVE (free tier auto-sleeps; it should wake on connect — a DELETED endpoint never wakes)');
        console.log('     b. does the endpoint id in the hostname still exist? (ep-xxxx-pooler… must match your current branch)');
        console.log('     c. copy a fresh pooled connection string from the Neon dashboard and paste it into backend/.env');
        console.log('     d. corporate VPN/firewall blocks 5432 — try another network');
        console.log('     Prefer local development? docker compose up -d postgres && npm run db:setup');
      } else {
        console.log('     fix: verify the host/port with your provider; check firewall/security groups');
      }
    }
  }

  head('3) Prisma client freshness');
  let client = null;
  try { client = new (require('@prisma/client').PrismaClient)(); ok('@prisma/client loads'); }
  catch (e) { bad(`@prisma/client cannot load: ${e.message}`); }
  if (client) {
    const missing = ['user', 'product', 'campaign', 'coupon', 'floatingVideoAd', 'setting', 'mediaAsset'].filter((m) => typeof client[m]?.findMany !== 'function');
    if (missing.length === 0) ok('all expected models present (User, Product, Campaign, Coupon, FloatingVideoAd, Setting, MediaAsset)');
    else {
      bad(`missing models in generated client: ${missing.join(', ')}`);
      console.log('     fix: npx prisma generate  (inside backend/) — then restart the API');
      console.log('     this is the cause of "Cannot read properties of undefined (reading \'findMany\')"');
    }
    try { await client.$queryRaw`SELECT 1`; ok('SELECT 1 query succeeded'); }
    catch (e) {
      bad(`query failed: ${String(e.message).replace(/\s+/g, ' ').trim().slice(0, 160)}`);
      await client.$disconnect().catch(() => {});
      printSummary();
      return;
    }

    head('3.5) Schema sync (tables/columns the current code expects)');
    let drift = 0;
    const quiet = (fn) => async (...a) => {
      try { return await fn(...a); }
      catch (e) { bad(`could not inspect schema (${String(e.message).replace(/\s+/g, ' ').trim().slice(0, 110)})`); return false; }
    };
    const tableExists = quiet(async (name) => {
      // ::text cast — Prisma cannot deserialize the regclass type.
      const r = await client.$queryRawUnsafe(`SELECT to_regclass('public.\"${name}\"')::text AS t`);
      return r && r[0] && r[0].t !== null;
    });
    const columnExists = quiet(async (table, column) => {
      const r = await client.$queryRawUnsafe(
        `SELECT 1 FROM information_schema.columns WHERE table_name = $1 AND column_name = $2 LIMIT 1`, table, column
      );
      return Array.isArray(r) && r.length > 0;
    });
    for (const t of ['FloatingVideoAd', 'MediaAsset', 'Campaign', 'Coupon', 'DesignConfig']) {
      if (await tableExists(t)) ok(`table ${t} exists`);
      else { bad(`table ${t} MISSING — schema is out of sync`); drift += 1; }
    }
    for (const [t, col] of [['User', 'resetToken'], ['Product', 'subscriptionEligible']]) {
      if (await columnExists(t, col)) ok(`column ${t}.${col} exists`);
      else { bad(`column ${t}.${col} MISSING — schema is out of sync`); drift += 1; }
    }
    if (drift > 0) {
      bad(`${drift} schema item(s) missing — this causes P2021/P2022 errors (admin login 500, /products 500, "table does not exist")`);
      console.log('     fix: npm run db:sync   # inside backend/ — pushes the current schema, additive & safe');
    } else {
      ok('schema matches the current code');
    }
    await client.$disconnect().catch(() => {});

  }

  head('4) Schema shipped?');
  if (fs.existsSync('prisma/schema.prisma')) ok('prisma/schema.prisma present');
  else bad('prisma/schema.prisma missing — restore from the project zip');

  console.log(`\n${BOLD}Quick paths${OFF}`);
  console.log('  full reset (local):  docker compose up -d postgres && npm run db:setup');
  console.log('  just the admin user: npm run db:admin');
  console.log('  regenerate client:   npx prisma generate');
  const anyBad = false; // informational tool
  process.exit(0);
})();
