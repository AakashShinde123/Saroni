# ADMIN AUTH ROOT CAUSE — permanent analysis

**Date:** 2026-12-02 · **Status:** Fix implemented + verified (see `docs/testing/ADMIN_LOGIN_STABILITY_REPORT.md`)

## Symptom

Admin login repeatedly shows: *"Login Failed — The server is temporarily unavailable. Please try again in a few seconds."* — historically intermittent, reappearing after backend restarts or environment rebuilds.

## Root-cause chain (verified end-to-end)

1. **`backend/.env` is gitignored and therefore absent in every rebuilt environment** (fresh clone, recycled sandbox, new deploy). `ROOT_CAUSE_REPORT_2026-12-02.md` already identified a missing `.env` as the previous cause; the rebuild that produced this audit recreated the identical condition — proving the fix had not been made *permanent*.
2. With no `.env`, `JWT_ACCESS_SECRET`/`JWT_SECRET` is `undefined` at runtime.
3. Two failure modes followed:
   - **Pre-`auth.config.js` (legacy):** server boots; the first `jsonwebtoken.sign()` throws `secretOrPrivateKey must have a value` → login 500.
   - **Post-`auth.config.js`:** server refuses to boot (`FATAL: JWT_ACCESS_SECRET … not set`, exit 1) → every request fails at the proxy.
4. The frontend mapped **any** 5xx or non-JSON login response to the misleading copy *"The server is temporarily unavailable. Please try again in a few seconds."* — the server was actually **down or misconfigured**, not "temporarily unavailable".

**Why it kept coming back:** every fix repaired the *current* environment (recreating `.env`, restarting the server) instead of making the failure state itself recoverable and diagnosable. The environment rebuild erased the repair each time.

## Contributing weaknesses (all fixed)

| Weakness | Location before fix | Fix |
|---|---|---|
| Admin token expiry diverged (7d vs customer 1d) | `admin-auth.routes.js:10` | Centralized `adminAccessExpiry` in `auth.config.js` (`JWT_ADMIN_EXPIRY || JWT_ACCESS_EXPIRY || '1d'`) |
| Admin refresh re-signed with raw env lookup | `admin-auth.routes.js:99-105` | Uses `signAdminToken()` from the central config |
| `JWT_REFRESH_SECRET` silently fell back to access secret — everywhere | `auth.config.js:35` | **Required in production** (fail-fast); dev fallback now emits a loud startup warning |
| `COOKIE_SECRET` absence was invisible | — | Startup warning; banner reports `cookieSecret` presence |
| Misconfiguration invisible at boot | — | `server.js` prints an `[auth] configuration OK …` banner (booleans only, never secret values) |
| Misleading frontend copy | `admin/login/page.tsx:56,61` | Distinct messages: unreachable API / non-JSON / `AUTH_MISCONFIGURED` tagged code / 401 vs 403 server messages |
| No tagged error codes for config failures | login 500 handler | `code: 'AUTH_MISCONFIGURED'` with actionable text |

## The permanent fix (three layers)

### Layer 1 — Fail-fast + diagnosis (already in V2, now hardened)
`src/config/auth.config.js` is the single source of truth for signing/verification for BOTH admin and customer auth. Missing/short secret → process exits with a remediation message. `server.js` logs an auth diagnostics banner at boot.

### Layer 2 — Self-healing bootstrap (`scripts/bootstrap-env.js`)
Wired into `prestart`/`predev` (`npm run bootstrap:env` also available):
- Creates `backend/.env` **only if the file does not exist** (idempotent).
- Generates `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET`, `CREDENTIALS_ENCRYPTION_KEY` once via `crypto.randomBytes(48/32)` and **persists** them → restarts never rotate secrets; tokens survive restarts.
- Reuses platform-provided `DATABASE_URL` when present; accepts `--database-url=` / `BOOTSTRAP_DATABASE_URL` for local setups.
- Secret values are written only to the file (mode 0600) — never logged, never echoed.

This converts the historical brick (server down) into a functional first boot with persisted secrets, while managed platforms with platform env vars remain unaffected.

### Layer 3 — Honest frontend error mapping
`admin/login/page.tsx` now distinguishes: network unreachable ("start the backend / check the deployment URL"), non-JSON proxy response, `AUTH_MISCONFIGURED` (actionable: set `JWT_ACCESS_SECRET`), generic 5xx, and real credential errors (401/403 messages from the server).

## Explicit rules honoured

- No new JWT secret is generated per restart (only once, only when `.env` is absent, then persisted).
- No hardcoded secrets anywhere; no secret values in logs (banner uses booleans/expiries only).
- No secret material printed in this document.

## What still requires production verification

- Railway/platform deployment environment variables (documented in `.env.example`; `docs/release/PRODUCTION_GO_LIVE_CHECKLIST.md`).
- Cookie `secure` flag behaviour behind the production TLS proxy (`secure: NODE_ENV==='production'` — verify `trust proxy` config).
- Admin sessions under horizontal scaling (in-process JWT + DB `Session` rows are per-database; verify single-DB deployment).
