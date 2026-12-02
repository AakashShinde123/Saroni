# INITIAL PROJECT AUDIT — Saroni Wellness (Stage 0 / Phase 0)

**Audit date:** 2026-12-02
**Scope:** Full repository inspection before modification, per the master implementation spec.
**Classification legend:** PASS · NEEDS IMPROVEMENT · FAIL · NOT IMPLEMENTED · NOT CONFIGURED · BLOCKED BY EXTERNAL CREDENTIALS

---

## 1. Architecture & technology stack (verified from repository)

| Layer | Technology | Evidence |
|---|---|---|
| Backend | Node.js + Express 4.21 + Prisma 5.22, PostgreSQL (Neon) | `backend/package.json`, `backend/src/server.js` |
| Frontend (storefront + admin) | Next.js 14 App Router, TypeScript, Tailwind, motion | `frontend/package.json` |
| Mobile | React Native 0.73 stubs (two apps, not buildable) | `mobile/customer-app`, `mobile/erp-app` |
| Proxy | Next.js rewrites `/api/:path*` → `BACKEND_URL` (default `http://localhost:4000`) | `frontend/next.config.js:64-77` |
| Deployment | Railway (nixpacks), docker-compose (postgres+backend+frontend), start.sh | root configs |

Backend: 25 route files, 232 endpoints mounted under `/api/v1`, central error handler, endpoint-specific rate limiting, helmet/CORS/Sentry scaffolding.

## 2. Overall status at audit time

| Area | Classification | Notes |
|---|---|---|
| Storefront pages (30+ routes) | **PASS** | Full commerce, content, AI page coverage; equivalents exist for all required pages except dedicated `/search` (handled via `/products?q=`) |
| Product image system | **PASS** | CMS-driven `ProductImageStage` with organic backdrops + SVG placeholder fallbacks (not white squares) |
| Design tokens | **PASS** | 24 runtime-rethemable `--saroni-*` variables, Fraunces serif + Inter sans |
| Admin panel | **NEEDS IMPROVEMENT** | 9/28 modules real end-to-end, 7 partial, 12 missing; 4 pages were dead (fixed 2026-12-02) |
| Backend business logic | **NEEDS IMPROVEMENT** | Order flow was non-transactional (fixed); payment verify unbound (fixed) |
| Payments | **PARTIAL** | Razorpay coded + unconfigured; Easebuzz partial (redirects fixed); GoKwik NOT IMPLEMENTED; COD works |
| Firebase auth | **NEEDS IMPROVEMENT** | Customer flow implemented + server-verified; hardcoded fallback project id |
| Cloudinary | **NOT CONFIGURED** | Fully implemented, blocked by credentials; local-disk fallback works |
| Database | **NEEDS IMPROVEMENT** | Migration drift (MediaAsset/DesignConfig not in migrations); data itself consistent |
| TanStack Query | **NEEDS IMPROVEMENT** | Installed + provider mounted, zero hooks used |
| Tests / CI | **FAIL → PARTIAL** | Zero tests existed; 31-assertion API suite now exists and passes (see `docs/testing/`) |
| Security | **NEEDS IMPROVEMENT** | Strong basics; reset-token log leak + webhook signing gaps (fixes applied where safe) |
| Performance/SEO | **NEEDS IMPROVEMENT** | `images.unoptimized: true`, no sitemap/JSON-LD, client-only rendering |
| Production readiness | **NOT READY** | See `docs/release/PRODUCTION_GO_LIVE_CHECKLIST.md` |

## 3. Working features (verified by live testing 2026-12-02)

- Admin authentication (login/me) with SUPER_ADMIN token issuance.
- Storefront catalog: products list + pagination + search + slug detail, categories.
- Complete COD order lifecycle: address → order → atomic stock decrement → cancel → stock restore. 31/31 automated assertions pass (`docs/testing/TEST_EXECUTION_REPORT.md`).
- Design Studio (asset library, card designer, sections, theme) with draft→publish→rollback, server-side `design:*` permissions.
- Support tickets, returns (admin + customer), settings CRUD, analytics (overview endpoint added).

## 4. Broken features fixed on 2026-12-02

| Issue | Classification before | Fix | Evidence |
|---|---|---|---|
| Admin Returns/Support/Credentials/Integrations pages sent `Bearer null` | FAIL | Token key corrected to `adminToken`; verified in browser | `src/app/admin/{returns,support,settings/*}` |
| 9 customer pages read a never-written localStorage key | FAIL | Switched to cookie token via js-cookie | `orders/[id]`, `returns/*`, `account/*`, `support/*`, `face-reading` |
| Order creation/cancel not transactional (oversell/corruption risk) | FAIL | `prisma.$transaction` + guarded atomic stock decrement | `backend/src/routes/order.routes.js` |
| Razorpay verify not bound to order/owner | FAIL | Ownership + gateway-order binding + idempotency | `backend/src/routes/payment.routes.js` |
| Easebuzz success/failure URLs pointed to nonexistent routes | FAIL | Redirect routes added; callback idempotent | `backend/src/routes/payment.routes.js` |
| Admin forgot/reset-password wrote nonexistent Prisma fields → 500 | FAIL | `User.resetToken/resetTokenExpiry` added (additive `db push`); token logging removed | `backend/prisma/schema.prisma`, `admin-auth.routes.js` |
| Settings credential save wrote nonexistent AuditLog/Setting fields → 500 | FAIL | Corrected to schema fields (`entity`/`newData`) | `backend/src/routes/settings.routes.js` |
| Analytics overview KPIs read a nonexistent endpoint | FAIL | `GET /admin/analytics/overview` implemented with aggregates | `backend/src/routes/admin.routes.js` |
| Dashboard linked to missing `/admin/orders/[id]` | FAIL | Real order detail page created | `frontend/src/app/admin/orders/[id]/page.tsx` |
| Address create/update mass-assigned raw body → 500 on unknown fields | FAIL | Field whitelist + required-field validation | `backend/src/routes/user.routes.js` |
| Shipping mismatch ₹500/₹50 vs ₹999/₹59 | FAIL | Unified on ₹999/₹59 (cart, checkout, backend, banner) | `cart/page.tsx`, `checkout/page.tsx`, `order.routes.js` |
| Track-order form dropped the order number | NEEDS IMPROVEMENT | `/orders` reads and filters by `?q=` | `frontend/src/app/orders/page.tsx` |
| Login 500s (backend restart) showed raw JSON parse errors | NEEDS IMPROVEMENT | Friendly "server unavailable" message; token presence check | `admin/login/page.tsx` |

## 5. Production blockers remaining (owner action required)

1. **Secrets**: `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET` are placeholder values in `backend/.env`. MUST be replaced before public exposure.
2. **External credentials absent** (services degrade honestly with 503s): Razorpay, Easebuzz, Cloudinary, MSG91, WATI, Gemini, Anthropic, Sentry. Firebase falls back to hardcoded project `saroni-3cebf` — confirm it is the real project or set `FIREBASE_PROJECT_ID/SERVICE_ACCOUNT`.
3. **GoKwik**: not implemented anywhere; requires provider contract + credentials (see `docs/audit/GOKWIK_INTEGRATION_AUDIT.md`).
4. **Deploy path does not run `prisma migrate deploy`** and migrations lag the schema (`db push` has been the de-facto mechanism).
5. **No backups, no staging environment, no CI.**
6. **Input validation** exists only on auth routes; ~220/232 endpoints accept raw body (highest-risk ones patched this session).
7. **Inbound webhooks** (chatbot/WATI/Exotel) lack signature verification — do not expose publicly until signed.
8. **Mobile apps are non-buildable stubs** (import missing `src/` directories).

## 6. Acceptance verdict

The application is **visually cohesive and functionally deep**, with a verified passing integration suite across the critical commerce chain. It is **not production-ready** until items in §5 are closed; none of them are fabricatable without owner-provided credentials or explicit authorization.
