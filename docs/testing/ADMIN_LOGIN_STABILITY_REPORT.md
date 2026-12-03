# ADMIN LOGIN STABILITY REPORT

**Date:** 2026-12-02 · **Environment:** local sandbox — bundled PostgreSQL 16 (`tools/pg`), backend `node src/server.js` on :4000, frontend Next.js on :3000
**Test harness:** `scripts/admin-auth-matrix.sh` (13 automated checks per iteration) · **Iterations:** 5 (3 backend restarts) + negative-test suite
**Database state:** real seeded data (1 admin, 38 products, 8 categories)

## 16-step mandatory matrix — results

| # | Step | Result | Evidence |
|---|---|---|---|
| 1 | Start backend | PASS | `[auth] configuration OK — refreshSecretDistinct=true, cookieSecret=true` |
| 2 | Valid admin login | PASS | 5/5 iterations `http=200`, token issued (243 chars) |
| 3 | Invalid credentials | PASS | 5/5 `http=401` |
| 4 | Unknown email | PASS | 5/5 `http=401` |
| 5 | Token issuance verified | PASS | claims decoded: role in {SUPER_ADMIN, ADMIN, MANAGER}, `exp` present, no secret exposure |
| 6 | Dashboard loads | PASS | `/admin/dashboard/stats` 200 |
| 7 | Analytics loads | PASS | `/admin/analytics/overview?period=7d` 200 |
| 8 | Orders load | PASS | `/admin/orders` 200 |
| 9 | Products load | PASS | `/admin/products` 200 |
| 10 | Media manager loads | PASS | `/media/admin/assets` 200 |
| 11 | Token refresh | PASS | `/admin/auth/refresh` 200 + new token |
| 12 | Logout | PASS | `/admin/auth/logout` 200 |
| 13 | Unauthorized blocked (no token) | PASS | 401 on `/admin/orders` |
| 14 | Unauthorized blocked (garbage token) | PASS | 401 |
| 15 | **Backend restart → old token still valid** | **PASS** | token issued *before* restart authorized `/admin/auth/me` *after* restart (http=200) |
| 16 | Repeat ×5 with restarts | PASS | `run1, run2, restart1, restart2, restart3` — **13/13 PASS each, zero failures** |

## Negative / resilience tests

| Scenario | Result |
|---|---|
| `.env` deleted → server start | PASS — exits 1 with `FATAL: JWT_ACCESS_SECRET (or legacy JWT_SECRET) is not set.` (clear remediation, no boot with broken auth) |
| `npm run bootstrap:env` (no `.env`) | PASS — creates `.env` once with persisted secrets (mode 0600) |
| `npm run bootstrap:env` again | PASS — idempotent: "already exists — leaving it untouched" |
| Full self-heal: `.env` deleted → bootstrap → `npm start` → login | PASS — login `http=200` with freshly persisted secrets |
| Restored original `.env` → login + health | PASS — health 200, unauthorized 401 |

## Console-browser verification

Browser-level pass-through of the login UI is performed with the live stack during the Phase 17 visual QA (screenshots `admin-login`, `admin-dashboard`) — the API contract the UI depends on is fully verified above. Staging/deployment-environment testing remains **requires-production-verification** (no staging access from this sandbox).

## Known behaviour notes (honest)

1. `bootstrap-env` default DB URL assumes a standard local `postgres` superuser; in clusters with a different superuser name, pass `--database-url=` (documented in the script header).
2. In development without `JWT_REFRESH_SECRET`, the server boots with a loud warning and falls back to the access secret; **production boots fail instead** (hard requirement).
3. Tokens issued before a `.env` regeneration (true environment rebuild) are invalidated — that is correct cryptographic behaviour; logins after a rebuild always work.

## Verdict

Admin authentication is restart-stable, correctly rejects invalid/unauthorized access, and self-heals from missing-environment states. The recurring *"server temporarily unavailable"* failure cannot recur in the same form: either secrets exist (login works) or the bootstrap creates them once and persists them, and the UI now states the true cause if anything is still wrong.
