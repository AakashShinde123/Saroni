# Saroni Wellness — Root-Cause Report (Master Spec V2, Phase 0)

**Date:** 2026-12-03 · **Scope:** Spec V2 §1–§2 critical bugs + §12–§13 integrations · **Method:** every claim below was verified against the live code and, where marked **[VERIFIED]**, exercised over real HTTP against the running backend (scripts `p0-admin-acceptance.js`, `phase35-verification.js`, `gokwik-local-e2e.js`).

---

## 1. Admin login failure — `FATAL: JWT_ACCESS_SECRET or JWT_SECRET environment variable is not set`

**Root cause:** the backend process started without its environment file (`backend/.env`), so `jwt.sign()` received an empty secret (`secretOrPrivateKey must have a value` at `admin-auth.routes.js:64`) and every downstream authenticated call (`/admin/dashboard/*`) returned 500. This is a **runtime configuration problem, not a code bug** — and it is exactly the failure mode the spec's own log evidence describes.

**Fix architecture (in place, verified):**
- `backend/src/config/auth.config.js` — single source of truth: `JWT_ACCESS_SECRET` with intentional legacy `JWT_SECRET` fallback, `JWT_REFRESH_SECRET` for refresh tokens, startup validation that **fails fast with a clear error** instead of signing with a random or empty secret. The same config object is used for signing and verification.
- `backend/scripts/bootstrap-env.js` — generates a complete `.env` with strong random secrets on first run; values are never committed.
- `backend/.env.example` — placeholder template with generation instructions (`openssl rand -hex 64`).

**Verification [VERIFIED]:** admin login → 200 + token; `GET /admin/dashboard/stats|recent-orders|low-stock` → 200; invalid password → 401; no token → 401; garbage token → 401; logout → 200. **9/9 acceptance checks passed** (see TEST_REPORT.md).

## 2. Media Prisma error — `Cannot read properties of undefined (reading 'findMany')`

**Root cause (historical):** the generated Prisma client predated the `MediaAsset` model. **Current state:** `MediaAsset` + `MediaAssetRevision` exist in `prisma/schema.prisma`; `media.routes.js` uses `req.prisma.mediaAsset`; the global error handler additionally maps stale-client TypeErrors to an actionable 503 (`PRISMA_CLIENT_STALE`).

**Verification [VERIFIED]:** `GET /api/v1/media` returns the full 52-asset graphics registry + DB overrides; `prisma.mediaAsset.count()` succeeds; the design-studio media manager lists/uploads/syncs.

## 3. Nodemon restart loop

**Root cause (historical):** generated files (Prisma client) and logs inside watched directories triggered restarts. **Fix in place:** `backend/nodemon.json` ignores generated/output paths while still watching real source changes. Backend start-and-stay-stable verified during this audit (single process for the whole session).

## 4. Gemini AI — `POST /api/v1/ai/chat → 500`

**Found in this audit (fixed):** the service threw a plain `Error` marked `statusCode=503` but not `isOperational`, so the global handler rendered it as **"Internal server error"** — an unfriendly message (status was already an honest 503; the spec's log-era 500 came from the same missing-config class as §1). **Fix:** `vaidya.service.js` now throws `AppError('AI consultation is temporarily unavailable — it is not configured on this server…', 503, 'AI_NOT_CONFIGURED')` → friendly honest 503, no fake success. Note: the `stack` field appears **only with `NODE_ENV=development`** by design (`errorHandler.js:67`); production responses never include it.

**Verification [VERIFIED]:** `POST /api/v1/ai/chat` without a key → **503**, friendly message, code `AI_NOT_CONFIGURED`.

## 5. `GET /api/v1/products/slug/admin → 404`

**Verified not reproducible in current code:** no frontend caller requests a literal `admin` slug (all callers pass real route slugs from Next dynamic segments). Real-slug lookup returns **200**, unknown slug returns an honest **404** [VERIFIED]. The historical bad request came from the pre-fix code generation; current behavior is correct.

## 6. Razorpay

**Current state (spec-compliant):** no `Razorpay not configured` startup warning exists anywhere in `src/` (removed in a prior repair); the checkout UI is GoKwik + COD only (`PaymentStep.tsx` documents Razorpay as *retired*); the legacy Razorpay endpoints remain isolated behind `razorpayService.isConfigured` (honest 503 when keys absent — they can never run) and historical order records are untouched. **Verified [VERIFIED]:** no active Razorpay path executes; GoKwik is the only online gateway.

## 7. Coupon engine — enum mismatch chain (found in this audit, fixed)

**Root cause:** three layers disagreed — Prisma schema enum `PERCENTAGE|FIXED|FREE_SHIPPING`, admin validator accepted `PERCENT|FLAT`, admin UI sent `PERCENT`. Net effect: **percentage coupons could never be created** (Prisma rejects the invalid enum). **Fix:** validator accepts the schema enum (+ maps legacy aliases); admin UI uses the enum values and renders `%`/`₹`/free-shipping accordingly.

**Verification [VERIFIED]:** coupon create → 201; duplicate → 400; offers feed displays it; order engine computes server-side with min-order, max-cap and a new **negative-total clamp** (discount ≤ subtotal, spec §6).

## 8. Floating video ad — lifecycle verified

The model, admin manager and public feed existed but had never been exercised end-to-end. **Verification [VERIFIED]:** create (`enabled` + `status:'active'`) → 201; public feed serves it with a stripped, public-safe payload; disable → hidden; delete → gone.

---

## Remaining non-code requirements (credentials, not implementation)

| Item | Status |
|---|---|
| GoKwik production credentials (`GOKWIK_APP_ID/SECRET`, session URL, webhook secret) | Pending merchant contract — full guide in `docs/GOKWIK-SETUP.md`; local mock test mode verified end-to-end |
| Shiprocket credentials (`SHIPROCKET_EMAIL/PASSWORD`) | Pending merchant account — service is env-guarded, honest 503 verified |
| Cloudinary credentials | Optional for local dev (design studio degrades honestly); sync-graphics verified |
| Gemini API key | Optional — honest 503 verified |
