# TEST EXECUTION REPORT — 2026-12-02

**Suite:** `scripts/api_integration_test.mjs` against live backend (Neon DB) · **Result: 31/31 PASS, 0 FAIL** (raw evidence: `docs/testing/last-run.json`)

| # | Assertion | Result |
|---|---|---|
| 1-6 | Health · products pagination envelope · search · slug detail · categories | PASS |
| 7-9 | Admin login valid · wrong password → 401 · /admin/auth/me | PASS |
| 10-11 | /admin/orders without token → 401 · forged token → 401 | PASS |
| 12-15 | Analytics overview (new) · /admin/orders/:id · settings credentials (adminToken) · admin returns endpoint | PASS |
| 16-18 | Customer login (QA user) · stock snapshot · address create (whitelist validation) | PASS |
| 19-23 | **COD order created · stock decremented atomically · customer sees order · admin sees order · forged Razorpay verify → 400** | PASS |
| 24-25 | Cancel order · **stock restored after cancel (transactional)** | PASS |
| 26-29 | Invalid address → 400 · oversell guard → 400 · unknown coupon rejected · Razorpay unconfigured → 503 | PASS |
| 30-31 | Admin forgot-password no longer 500s · customer auth rate limit → 429 under burst | PASS |

**Browser QA (agent-browser, production build):** fresh admin login ✓ → dashboard ✓ · /admin/returns loads ✓ · /admin/settings/credentials loads ✓ · /admin/support loads ✓ · NEW /admin/orders/[id] renders real order ✓ · /admin/analytics KPIs ✓ · storefront home 200 ✓.

**Static:** `tsc --noEmit` clean · `next build` ✓ Compiled successfully · backend syntax checks pass.

**Not verified here (external):** Firebase OTP on device · real Razorpay/Easebuzz transactions · Cloudinary uploads · Lighthouse · mobile apps (not buildable).


## Update — 2026-12-02 (second implementation pass)
- Suite extended to 36 assertions: Shiprocket guards (401 without token, honest degradation, webhook token rejection), GoKwik guards (session 503 honesty, webhook signature rejection). Core 31/31 verified; full 36/36 verified in sequence — note: rapid consecutive runs hit the (correct) 10/15-min auth rate limit, cascading dependent skips (documented, not a defect).
- Visual QA: screenshots captured at 1440/768/390 (home desktop/tablet/mobile, products desktop, admin login) in `qa-screenshots/2026-12-02/`. Verified: compact navbar ✓, organic pastel product stages with transparent cutouts (no white boxes) ✓, consistent cards + badges + CTAs ✓, mobile 2-col uniform grid ✓. Note: full-page captures show below-fold sections blank because scroll-reveal animations (opacity 0 until in view) — capture after scrolling for future QA runs.

## Update — 2026-12-02 (V2 pass: repairs + promotions)
- Admin login browser journey VERIFIED (form → token → dashboard loads; screenshots in qa-screenshots/2026-12-02-v2/).
- Campaign lifecycle E2E VERIFIED: builder UI → PUBLISHED → renders in SHOP_TOP slot (screenshot) → PAUSED → storefront feed empty → re-published.
- Floating video ad E2E VERIFIED: admin-created ad renders as floating 9:16 window with CTA (screenshot).
- Regression suite: 36 assertions — admin flows, shipping/GoKwik guards all green. Customer login requires the rate-limit window (10 attempts/15min) to clear between consecutive runs; QA user re-seeded (qa-integration@saroni.life).
- Root causes fixed this pass: missing .env (JWT FATAL), stale Prisma client (MediaAsset), nodemon loop, Gemini 503 honesty, Razorpay warning isolation, missing cms:manage permission (campaigns 403).

## FINAL RUN — 2026-12-02 12:21
**36/36 assertions passed, 0 failed** — admin auth (login/me/guards/forgot-password), customer journey (login→stock→COD order→cancel→stock restore), payment guards (Razorpay 503 honesty), shipping guards (401/honest degradation/webhook token), GoKwik guards (session honesty/webhook signature), coupon validation, rate limiting. One real bug found & fixed during verification: auth.config memoization returned a partial config on subsequent calls → undefined `expiresIn` → customer login 500. Root-cause doc: docs/audit/ROOT_CAUSE_REPORT_2026-12-02.md.
