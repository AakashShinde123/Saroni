# BACKEND AUDIT — Phase 7 (updated 2026-12-02)

**Stack:** Express 4.21 + Prisma 5.22 + PostgreSQL (Neon). Entry `backend/src/server.js`. 25 route files, 232 endpoints under `/api/v1`.

## Architecture — PASS (with minor inconsistencies)
- Middleware chain (server.js:77-144): Sentry → requestId → requestLogger → helmet+securityHeaders → CORS allowlist → body 10mb → cookies → compression → CSRF token issuance → routes → 404 → Sentry → errorHandler.
- Consistent `{ success, ... , requestId }` envelopes; central error handler maps Prisma P2002/P2025 + JWT errors (`middleware/errorHandler.js`).
- Minor: some admin/media routes use inline `res.status(500)` instead of `next(error)`.

## Authentication & RBAC — PASS with NEEDS IMPROVEMENT
- Customer JWT (`middleware/auth.middleware.js:21-42`) + refresh rotation against `Session` table.
- Admin: `verifyAdminToken` restricts to SUPER_ADMIN/ADMIN/MANAGER (`admin.middleware.js:7-84`); coarse `rolePermissions` map at :108-122; fine-grained PERMISSIONS map in auth.middleware is largely unreachable for /admin routes (dual-system inconsistency).
- Rate limiting: auth 10/15min, api 100/15min, admin 500/15min, AI 20/h (verified live: burst → 429).
- NEEDS IMPROVEMENT: 7-day admin access tokens with no frontend refresh; sessions store raw JWTs.

## Payments — per provider
| Provider | Status | Evidence |
|---|---|---|
| Razorpay | IMPLEMENTED (code) / NOT CONFIGURED (env) | `razorpay.service.js` HMAC-SHA256 verify; webhook signature check. Verify route now binds gateway order→DB order→owner + idempotency (fixed 2026-12-02, tested: forged payment → 400) |
| Easebuzz | PARTIAL → improved | SHA512 server-side hash verify; success/failure browser redirects added (fixed); callback now idempotent |
| GoKwik | NOT IMPLEMENTED | zero matches |
| COD | IMPLEMENTED | `order.routes.js` default flow |

## Integrations
| Service | Status |
|---|---|
| Firebase admin (verifyIdToken) | IMPLEMENTED / PARTIALLY CONFIGURED (hardcoded fallback project `saroni-3cebf`) |
| Cloudinary | IMPLEMENTED / NOT CONFIGURED (local-disk fallback) |
| MSG91 SMS/OTP/email | IMPLEMENTED / NOT CONFIGURED |
| WATI WhatsApp | IMPLEMENTED / NOT CONFIGURED |
| Gemini (Vaidya AI) | IMPLEMENTED / NOT CONFIGURED |
| Anthropic (face/medical AI) | IMPLEMENTED / NOT CONFIGURED |
| Exotel/Knowlarity call center | IMPLEMENTED / NOT CONFIGURED |
| Sentry | IMPLEMENTED / NOT CONFIGURED |
| Redis, cron jobs, websockets | NOT IMPLEMENTED (declared dep only for Redis) |

## Top risks (status after 2026-12-02 fixes)
1. ~~Order creation not transactional~~ **FIXED** — `$transaction` + guarded atomic decrement; verified (stock decrement/restore tests pass).
2. ~~Razorpay verify unbound~~ **FIXED**.
3. ~~Reset-token logging~~ **FIXED** — token never logged now.
4. Unverified inbound webhooks (chatbot.routes.js:37-47, webhook.routes.js:45) — **OPEN, HIGH** — do not expose publicly.
5. Input validation only on auth routes (~220 endpoints raw) — **OPEN, MEDIUM-HIGH** — highest-risk write endpoints (addresses) patched with whitelist; full validation pass still required.
6. CSRF middleware implemented but never mounted — **OPEN, MEDIUM** (mounting without frontend token support would break flows; needs coordinated change).
7. `loadCredentialsToEnv` exported but never called — dead DB-credential hydration.

## Tests
None existed at audit. Now: `scripts/api_integration_test.mjs` (31 assertions, all passing) covering health, catalog, admin auth+RBAC, customer journey (order transactionality, cancel, forged payment), validation, rate limiting.
