# Database Troubleshooting — Prisma errors in the admin panel

This guide covers every database-side failure you can hit: schema drift
(`P2021`/`P2022`), unreachable database (`P1001`), stale Prisma client
(`findMany` of undefined), and admin login 401s.

## Step 0 — run the doctor

```bash
cd backend
npm run db:doctor
```

It checks, in order: `.env` presence → `DATABASE_URL` validity → raw TCP reachability
→ Prisma client freshness → **schema sync (tables/columns the code expects)** → a real
`SELECT 1`. Every ✘ it prints comes with the exact fix command. Do this first.

---

## 1. Schema out of sync — `The table/column ... does not exist` (P2021 / P2022)

**This is the most common error after upgrading the project against an old database.**
Symptoms you may see together:

```
The table `public.FloatingVideoAd` does not exist in the current database.   → /promo-video/active 503
The table `public.MediaAsset` does not exist in the current database.        → media list errors
The column `Product.subscriptionEligible` does not exist in the current db.  → /api/v1/products 500
The column `User.resetToken` does not exist in the current database.         → admin login 500
```

Root cause: your database (e.g. the Neon DB `neondb`) was created from an **older
schema version**; the new code expects tables/columns that were added since.

**The fix is one command:**

```bash
cd backend
npm run db:sync
```

What it does:

1. `prisma db push` — creates the missing tables/columns. **Additive and safe: your
   existing data (products, users, orders) stays.**
2. `prisma db seed` — refreshes catalog/settings seed data (idempotent upserts).
3. `node src/seeders/admin-user.seed.js` — guarantees the admin login works.

Neon note: `db push` cannot run against the **pooler** host, so `db:sync` derives the
direct URL automatically by stripping `-pooler` from your hostname — you do NOT need
to edit `.env`. If a push ever wants to DROP data (schema drift in the other
direction), it stops and tells you to re-run `npm run db:sync -- --force` explicitly.

The API also reports this state cleanly now: instead of a raw stack you get
`503 {"code":"SCHEMA_OUT_OF_SYNC","error":"... Run \`npm run db:sync\` ..."}`, and
`npm run db:doctor` section 3.5 lists exactly which tables/columns are missing.

## 2. Unreachable — `Can't reach database server` (P1001) / Neon asleep or deleted

`db:doctor` already proved your current Neon endpoint is reachable, but for reference:

1. Neon console → is the project/branch ACTIVE? Free-tier DBs auto-sleep and wake on
   connect; a **deleted** endpoint never wakes — copy a fresh pooled connection string
   from the dashboard into `backend/.env`.
2. Keep `-pooler` in `DATABASE_URL` for the app, and append
   `?sslmode=require&pgbouncer=true&connect_timeout=15`.
3. VPN/firewall blocking 5432? Try another network.
4. Prefer local: `docker compose up -d postgres` (repo root) then `npm run db:setup`.

The backend **survives** an unreachable DB: it boots, `/health` reports
`"database": "unreachable"` with `status: degraded`, DB routes answer a clean
`503 DB_UNREACHABLE` with instructions, and a watchdog reconnects every 30 s.

## 3. `Cannot read properties of undefined (reading 'findMany')`

The generated Prisma client predates a schema model. Fix inside `backend/`:

```bash
npx prisma generate
# then restart the API
npm run dev
```

The API maps this crash to a clear 503 `PRISMA_CLIENT_STALE` message.

## 4. Admin login says "Invalid email or password" forever

Old seeders skipped an existing admin row, leaving a stale password hash. The seeder
is self-healing now:

```bash
npm run db:admin        # inside backend/ — resyncs the canonical credentials
```

Defaults: `admin@welnaceuticals.in` / `Admin@123` (override with `ADMIN_SEED_EMAIL`
and `ADMIN_SEED_PASSWORD` before running; change the password after first
production login).

## 5. What each code means

| Code | Meaning | Typical fix |
| --- | --- | --- |
| `P1000` | Authentication failed against the DB | Wrong user/password in `DATABASE_URL` |
| `P1001` | Server unreachable | Dead/paused endpoint, firewall — §2 |
| `P1002` | Timed out connecting | Network latency / firewall |
| `P1008` | Operation timed out | Retry; check load |
| `P1010` | User denied access | Wrong DB user or missing grants |
| `P1017` | Server closed the connection | DB restarted mid-run — API self-heals |
| `P2021` | Table does not exist | **`npm run db:sync`** — §1 |
| `P2022` | Column does not exist | **`npm run db:sync`** — §1 |
| 503 `SCHEMA_OUT_OF_SYNC` | DB predates current schema | `npm run db:sync` — §1 |
| 503 `PRISMA_CLIENT_STALE` | Generated client outdated | `npx prisma generate` — §3 |

## 6. Golden rule after every project upgrade

```bash
cd backend
npm install          # deps
npx prisma generate  # regenerate client from the shipped schema
npm run db:sync      # bring the DATABASE up to that schema
npm run dev
```

`db:sync` is idempotent — run it any time; when nothing is missing it finishes in a
few seconds.
