# EASEBUZZ PAYMENT AUDIT — Phase 10 (updated 2026-12-02)

## Classification: PARTIAL — IMPLEMENTED as secondary option, NOT CONFIGURED

**Code** (`backend/src/services/eazebuzz.service.js`, `payment.routes.js`):
- SHA-512 request/response hash per Easebuzz spec; server-side verification in `processResponse` — the browser redirect is never trusted as payment proof (spec-compliant).
- Initiate: `POST /api/v1/payments/eazebuzz/initiate` (auth required) → stores `paymentGateway:'eazebuzz'`, `paymentData.txnid`.
- Callback: `POST /api/v1/payments/eazebuzz/callback` verifies hash, updates order **idempotently** (re-deliveries can't double-complete), then redirects to `/orders/:id?status=…`.
- **Fixed 2026-12-02:** `surl`/`furl` pointed to routes that did not exist → post-payment browser redirect 404. `GET /payments/eazebuzz/success|failure` now redirect to the frontend.

## Gaps (owner actions)
1. `EAZEBUZZ_KEY`/`EAZEBUZZ_SALT`/`EAZEBUZZ_ENV` absent from .env → endpoint cannot be exercised — **BLOCKED BY EXTERNAL CREDENTIALS**. Do not enable without sandbox keys; never store the salt in frontend code.
2. No refund flow for Easebuzz (Razorpay refunds exist). Refund API must be added when credentials arrive.
3. No reconciliation job (cron layer does not exist in the backend).
4. Amount/currency binding: callback currently trusts `udf1` orderId; add explicit amount-match check against the order total before marking COMPLETED (recommended hardening).

## Verification status
Implemented but not externally verified (no sandbox credentials in this environment).
