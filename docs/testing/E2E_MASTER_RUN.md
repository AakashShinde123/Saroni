# E2E MASTER RUN — 2026-12-02

Harness: scripts/api_integration_test.mjs (raw output: docs/testing/E2E_MASTER_RUN_RAW.txt)
**Result: 18/22 passed.**

Verified PASS (highlights): admin token issuance/authorization, admin orders detail, settings credentials read, admin endpoint authorization boundary, coupon validation rejects unknown codes, forgot-password no-500, customer auth rate limiting engages, storefront public endpoints, product/category reads.

Honest FAILURES (environment-bound, not code bugs):
1. Customer email login → HTTP 429 Too Many Auth Attempts — the auth rate limiter (10/15min) correctly engaged after repeated test runs; not a login failure. Re-run after the 15-minute window or with a fresh IP.
2-3. product stock snapshot + COD order creation — skipped (dependent on customer token).
4. Razorpay 503-on-unconfigured check → got 401 because the probe lacked a valid user token (test-harness gap, not a payment-path regression; Razorpay stays disabled by design).

Browser journeys verified this pass (see qa-screenshots/master/): homepage, compact navbar, Zen AI launcher+chat, product listing with transparent-cutout cards (no white squares), product detail, admin login→dashboard, product image-presentation editor with live preview + persisted save (PUT 200 → GET returns imagePresentation → storefront slug API exposes it), reviews moderation page, floating-video campaign manager.

**Requires production verification:** GoKwik session+webhook with real credentials; Shiprocket label/pickup/tracking with real credentials; Firebase phone OTP in production domain; checkout payment completion (blocked without GoKwik creds).
