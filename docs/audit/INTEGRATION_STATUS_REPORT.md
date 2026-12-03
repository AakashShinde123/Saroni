# INTEGRATION STATUS REPORT (2026-12-02)

## GoKwik — PRIMARY CHECKOUT (required)
**Status: Architecture complete & credential-guarded. BLOCKED by owner credentials.**
- `backend/src/services/gokwik.service.js`: `isConfigured()` requires GOKWIK_APP_ID + GOKWIK_APP_SECRET; session URL from GOKWIK_SESSION_URL (no invented defaults); configurable auth header; webhook HMAC-SHA256 timing-safe verify; idempotent; amount(±0.5)+currency(INR) checks; ONLY authority to confirm payment.
- Routes: POST /api/v1/payments/gokwik/session → **503 GOKWIK_NOT_CONFIGURED** until creds; POST /api/v1/payments/gokwik/webhook verified.
- Razorpay intentionally disabled (503 "disabled") — NOT a silent fallback; Easebuzz kept as clearly-separate optional gateway (flagged: needs env guard).
- **MISSING FROM OWNER:** GoKwik app credentials + session/checkout endpoint URL + webhook secret + merchant agreement on webhook events. Documented in .env.example (6 vars).

## Shiprocket — SHIPPING (required)
**Status: Fully implemented service + routes. BLOCKED by credentials (sandbox).**
- Token auth (9-day cache), serviceability, adhoc order, AWB assign, tracking, cancel, manifest; webhook token via x-api-key timing-safe; stage mapping prevents backwards transitions; customer tracking public.
- Fixed this pass: `logger` ReferenceError in webhook error path (shipping.routes.js).
- COD supported end-to-end for eligible confirmed orders.
- **MISSING:** SHIPROCKET_EMAIL/PASSWORD + webhook token; needs production verification of pickup/label flows.

## Firebase — AUTH
**Status: Working (hybrid). One production task.**
- Server-side ID-token verification (phone/Google/Apple/email) → creates/links local User, issues backend JWT pair. Client config in frontend/src/lib/firebase.ts.
- ⚠️ Client has hardcoded API-key fallback (project saroni-3cebf) — must switch to env-only before public prod (NEXT_PUBLIC_FIREBASE_*). No account duplication: Firebase ID tokens map to existing users by phone/email.

## Cloudinary — MEDIA
**Status: Working service; BLOCKED in sandbox by credentials.**
- Upload/delete/transform guarded by isConfigured(); product images fall back to local /uploads; Design-Studio slot uploads 503 without creds (honest).
- Stores public_id + URL on MediaAsset/ProductImage; revisions tracked.

## Gemini / Anthropic — AI
- /api/v1/ai/chat works with GEMINI_API_KEY; returns 503 AI_NOT_CONFIGURED without it (honest; Zen AI widget shows graceful offline message). ANTHROPIC_API_KEY used by 4 diagnosis services (absent from .env.example — flagged).
