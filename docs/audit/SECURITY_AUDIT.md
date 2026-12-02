# SECURITY AUDIT — Phase 18 (updated 2026-12-02)

## PASS
- helmet + custom headers; strict CORS allowlist (no wildcard); rate limiting tiers (live-verified 429 under burst); zero raw SQL (Prisma only); bcrypt(12) admin passwords; bcrypt-hashed OTPs with attempt + send caps; httpOnly+sameSite cookies for customer tokens; no `dangerouslySetInnerHTML` in frontend; no hardcoded API keys in backend src; backend/.env git-ignored (verified); Sentry scrubbing config; CSP with frame-ancestors/object-src/base-uri.

## FIXED on 2026-12-02
- ~~Password-reset token logged to stdout~~ (removed; dev-only generic debug line).
- ~~Razorpay verify not bound to order/owner/amount~~ (ownership + gateway-order binding + idempotency; forged-payment test now 400).
- ~~Address endpoints mass-assignment/500s~~ (field whitelist + required-field 400).

## OPEN — ranked
1. **HIGH Placeholder secrets**: JWT_ACCESS_SECRET/JWT_REFRESH_SECRET/COOKIE_SECRET are `change-me` values — token forgery trivial if exposed. Owner must set strong random secrets before public deployment.
2. **HIGH Unverified inbound webhooks**: chatbot + WATI + Exotel webhooks accept unauthenticated payloads (Razorpay webhook is signature-verified but uses non-timing-safe compare — switch to `crypto.timingSafeEqual`). Do not expose publicly.
3. **MEDIUM-HIGH Validation gap**: express-validator only in auth.routes (~220 endpoints raw). Patch highest-risk writes next (products, reviews, coupons).
4. **MEDIUM Token duplication**: customer tokens also readable via JS cookie copies + admin token in localStorage under CSP allowing `unsafe-inline`/`unsafe-eval`. Path: move admin to httpOnly cookie + tighten CSP.
5. **MEDIUM CSRF**: middleware implemented but never mounted (would break current frontend until it sends the token) — coordinate before enabling.
6. **MEDIUM Uploads**: `/uploads` static serving unauthenticated; SVG allowed (sanitized) — review before production.
7. **LOW Admin brute-force**: admin login under 500/15min tier; add dedicated tighter limiter + lockout (`failedLoginAttempts`/`lockedUntil` fields already exist on User).
8. **LOW GA4/FB pixel IDs interpolated raw in website-builder generated HTML** — escape before use.

## Rule-compliance notes
- No secrets printed in this documentation; secrets referenced by name only.
- No authentication bypasses introduced; fixes are additive and test-covered.
