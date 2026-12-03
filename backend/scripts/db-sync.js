#!/usr/bin/env node
/**
 * DATABASE SYNC — run: npm run db:sync   (inside backend/)
 *
 * Brings the DATABASE up to the CURRENT SCHEMA. This is the fix for
 *   P2021 "The table ... does not exist" / P2022 "The column ... does not exist"
 * which appear after upgrading the project against an older database
 * (e.g. a Neon DB created from a previous zip version).
 *
 * What it does, in order:
 *   1. prisma db push   — creates missing tables/columns (additive; your data stays)
 *   2. prisma db seed   — refreshes catalog/settings seed data (idempotent)
 *   3. admin seeder     — guarantees the admin login works
 *
 * Neon users: db push cannot run against the *pooler* host, so this script
 * derives the DIRECT url automatically by stripping "-pooler" from the host
 * (and drops pgbouncer/connection_limit params). You do not need to edit .env.
 *
 * If push would drop data (destructive change), it stops and tells you to re-run
 * with --force to accept data loss.
 */
try { require('dotenv').config(); } catch { /* optional */ }
const { spawnSync } = require('child_process');

const c = (t) => process.stdout.isTTY ? `\x1b[${t}m` : '';
const GREEN = c('32'), RED = c('31'), BOLD = c('1'), OFF = c('0');
const ok = (m) => console.log(`${GREEN}✔${OFF} ${m}`);
const bad = (m) => console.log(`${RED}✘${OFF} ${m}`);
const info = (m) => console.log(`${BOLD}${m}${OFF}`);
const force = process.argv.includes('--force');

function directUrl(url) {
  try {
    const u = new URL(url.replace(/^postgresql:\/\//, 'http://'));
    // Neon pooled endpoints end in "-pooler"; the direct host is the same
    // endpoint without that suffix. Migrations must use the direct host.
    u.hostname = u.hostname.replace(/-pooler(?=\.)/, '');
    u.searchParams.delete('pgbouncer');
    u.searchParams.delete('connection_limit');
    u.searchParams.delete('connect_timeout');
    let out = `postgresql://${u.username}${u.password ? ':' + u.password : ''}@${u.hostname}${u.port ? ':' + u.port : ''}${u.pathname}`;
    const qs = u.searchParams.toString();
    if (qs) out += `?${qs}`;
    return out;
  } catch { return null; }
}

function run(label, cmd, args, env) {
  info(`\n--> ${label}`);
  const res = spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32', env: { ...process.env, ...env } });
  if (res.status === 0) { ok(`${label} done`); return true; }
  bad(`${label} failed (exit ${res.status})`);
  return false;
}

(async () => {
  console.log(`${BOLD}🌿 Welnaceuticals DB Sync${OFF}`);
  const url = process.env.DATABASE_URL;
  if (!url) { bad('DATABASE_URL is not set in backend/.env'); process.exit(1); }

  const direct = directUrl(url);
  const isPooled = /-pooler\./.test(url);
  console.log(`  source:     ${url.replace(/\/\/([^:]+):[^@]*@/, '//***@')}`);
  if (isPooled && direct) console.log(`  direct for migrations: ${direct.replace(/\/\/([^:]+):[^@]*@/, '//***@')}`);

  // 1) Schema push against the DIRECT host when the URL is pooled.
  const pushOk = run('prisma db push (create missing tables/columns)', 'npx', ['prisma', 'db', 'push', ...(force ? ['--accept-data-loss'] : [])], isPooled && direct ? { DATABASE_URL: direct } : {});
  if (!pushOk) {
    const out = spawnSync('npx', ['prisma', 'db', 'push'], { encoding: 'utf8', shell: process.platform === 'win32' });
    if (/would result in data loss|require a data loss/i.test(out.stdout || '') && !force) {
      console.log('\n  ⚠️  This push would DROP columns/tables (destructive). Your database has\n      schema drift in the other direction. Re-run with data-loss accepted ONLY if\n      you are happy to lose that data:');
      console.log('      npm run db:sync -- --force');
    } else {
      console.log('  Check the output above. `npm run db:doctor` helps diagnose.');
    }
    process.exit(1);
  }

  // 2) Seed data (uses the normal runtime URL).
  const seeded = run('prisma db seed (catalog/settings refresh)', 'npx', ['prisma', 'db', 'seed'], {});
  if (!seeded) console.log('  (seed failure is non-fatal if your data is already complete)');

  // 3) Admin user resync — guarantees admin login works.
  run('admin seeder (password resync)', 'node', ['src/seeders/admin-user.seed.js'], {});

  info('\n✅ Sync finished. Restart the backend (npm run dev) and reload the admin panel.');
  console.log('   If anything still errors, run: npm run db:doctor');
})().catch((e) => { console.error(e); process.exit(1); });
