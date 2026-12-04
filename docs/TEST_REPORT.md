# Saroni Wellness — Test Report (Master Spec V2 execution)

**Date:** 2026-12-03 · **Environment:** local sandbox (PostgreSQL 15 local, backend :4100, frontend :3000, Node 24). No third-party production credentials are configured locally — integration points are verified in their env-guarded honest-degradation modes, plus a full wire-format-accurate GoKwik mock.

**Principle:** every ✅ below is a real observed result from the listed script or HTTP check run during this session. Scripts live in the delivery ZIP (`backend/scripts/`, repo `scripts/`) or are quoted inline.

---

## Phase 1 — Critical backend repair (spec §1–§2)

**Script:** `backend/scripts/` + `scripts/p0-admin-acceptance.js` — **9/9 PASSED**

| Check | Result |
|---|---|
| Admin login (valid credentials) | ✅ 200, JWT issued |
| GET /admin/dashboard/stats | ✅ 200 |
| GET /admin/dashboard/recent-orders | ✅ 200 |
| GET /admin/dashboard/low-stock | ✅ 200 |
| Admin login (invalid password) | ✅ 401 rejected |
| Dashboard without token | ✅ 401 rejected |
| Dashboard with garbage token | ✅ 401 rejected |
| Logout | ✅ 200 |
| Post-logout token behaviour | ✅ stateless-JWT expiry documented in report |

Other §2 items: media registry list ✅ 200 (52 assets); AI chat without key ✅ **503** + friendly message; product slug lookup ✅ 200 / unknown ✅ 404; no Razorpay startup warning (grep-clean); nodemon ignore config present.

## Phase 3–5 — Promotions, coupons, floating video, shipping, CMS (spec §5–§7, §10, §13)

**Script:** `scripts/phase35-verification.js` — **13/13 PASSED**

| # | Check | Result |
|---|---|---|
| 1 | Create + publish campaign (`POST /campaigns/admin`) | ✅ 201 |
| 2 | Published campaign visible on storefront feed | ✅ 200, served |
| 3 | Paused campaign auto-hides | ✅ hidden |
| 4 | Backend rejects inverted schedule | ✅ 400 |
| 5 | Create coupon via admin (schema-enum fix) | ✅ 201 |
| 6 | `/campaigns/offers/active` displays coupon (display-only) | ✅ |
| 7 | Duplicate coupon code rejected | ✅ 400 |
| 8 | Create floating video ad | ✅ 201 |
| 9 | Public feed serves active ad (public-safe payload) | ✅ |
| 10 | Disabled ad hidden from public feed | ✅ |
| 11 | Shiprocket serviceability without credentials | ✅ honest 503 |
| 12 | Shiprocket public tracking without credentials | ✅ honest 503 |
| 13 | Design/CMS config served | ✅ 200 |

All QA rows created during the run were **deleted afterwards** (database left clean).

## Phase 5 — GoKwik checkout (spec §12)

**Script:** `scripts/gokwik-local-e2e.js` with `scripts/gokwik-local-mock.mjs` (wire-format-accurate fake GoKwik) — **8/8 PASSED** (run this session)

| # | Check | Result |
|---|---|---|
| 1 | Session creation `POST /payments/gokwik/session` | ✅ 200 |
| 2 | Redirect to hosted checkout (mock page) | ✅ 302 |
| 3 | Pay → HMAC-SHA256-signed webhook → order CONFIRMED/COMPLETED | ✅ |
| 4 | Webhook replay idempotent | ✅ "Already processed" |
| 5 | Tampered signature | ✅ 401 |
| 6 | FAILED event leaves order unconfirmed | ✅ |
| 7 | Amount mismatch | ✅ 400 |
| 8 | Session stamps `paymentGateway: gokwik` | ✅ |

Real-provider go-live steps (credentials pending): `docs/GOKWIK-SETUP.md`.

## Fixes applied this session (then re-verified)

1. **Coupon enum chain** — admin validator + UI now use the schema enum (`PERCENTAGE/FIXED/FREE_SHIPPING`); percentage coupons creatable; order engine matches.
2. **Negative-total clamp** — coupon discount can never exceed subtotal (spec §6 "prevent negative totals").
3. **AI friendly 503** — `AppError` with customer-appropriate message instead of "Internal server error".
4. **Sync-toast skip reasons** — design-studio media sync now reports *why* assets were skipped ("52 already on Cloudinary"), plus a prior session's session-envelope unwrap fix in `gokwik.service.js`.

## Browser QA (spec §17)

Performed after this report's API phase; see BROWSER_QA_REPORT.md for per-page results at 1440px / 768px / 390px, including a real admin login interaction.

## Honest limitations

- GoKwik/Shiprocket/Cloudinary/Gemini production credentials are not present locally; their code paths are verified in honest-degradation mode and (for GoKwik) against a wire-accurate mock. Real-provider acceptance requires the merchant contract values.
- Post-logout access tokens remain valid until expiry (stateless JWT); client clears its session. Server-side revocation would require a token blocklist — documented as a hardening option, not a defect.
