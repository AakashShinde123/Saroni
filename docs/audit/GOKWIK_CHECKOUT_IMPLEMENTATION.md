# GOKWIK CHECKOUT IMPLEMENTATION — 2026-12-02

## Status: IMPLEMENTED (seams + security model) / NOT EXTERNALLY VERIFIED (BLOCKED BY CREDENTIALS+CONTRACT)

**Business decision applied (PART 10):** GoKwik is the primary checkout & payment. **Razorpay retired from the active checkout** (`PaymentStep` rewritten — GoKwik + COD only). Easebuzz stays isolated server-side, not offered as an active method, no automatic fallback.

**Implemented without inventing provider specifics (per PART 11):**
- `backend/src/services/gokwik.service.js` — env-guarded service: session creation posts to `GOKWIK_SESSION_URL` (must come from the merchant contract — no invented default), configurable auth header (name/prefix), sandbox/production switch. `isConfigured=false` → honest 503; COD remains available.
- `backend/src/routes/gokwik.routes.js` — `POST /api/v1/payments/gokwik/session` (auth; validates ownership, creates session for the authoritative internal order) · `POST /api/v1/payments/gokwik/webhook` — the ONLY payment authority: HMAC-SHA256 over raw body (timing-safe), idempotency (already-completed → no-op), amount + currency verification, non-SUCCESS events recorded without confirming the order.
- Checkout flow: internal order created first (PENDING) → GoKwik session → hand-off (checkout_url redirect) → webhook confirms → admin sees CONFIRMED order. Frontend never marks payment complete; unconfigured GoKwik yields a clear "order saved as unpaid, no payment taken" state.
- Payment states remain separate from order/shipment states (PART 13 rules).

**Blocked items (owner):** GOKWIK_APP_ID/APP_SECRET, session endpoint URL + auth scheme from contract, webhook secret/header name. E2E tests (success/failed/cancelled/abandoned/duplicate/delayed) are specified in `docs/testing/GOKWIK_E2E_TEST_REPORT.md` and run once sandbox credentials exist.
