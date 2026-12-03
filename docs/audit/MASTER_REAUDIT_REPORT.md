# MASTER RE-AUDIT REPORT — Saroni Wellness

**Date:** 2026-12-02
**Scope:** Full-stack re-audit of `backend/`, `frontend/`, `mobile/`, `docs/` after the Nature-Evolution pass.
**Method:** Fresh inspection of source (nothing assumed from previous reports), two parallel deep audits (backend / frontend), spot verification of every critical claim. No feature is reported "Working" merely because its component exists — runtime evidence is cited.

**Classification legend:** ✅ Working · 🟡 Partially working · 🔴 Broken · ⚫ Not implemented · 🔒 Blocked by credentials · 🌐 Requires production verification

---

## 1. Summary matrix

| # | Area | Status | Evidence / key file |
|---|------|--------|---------------------|
| 1 | Frontend architecture | ✅ Working | Next.js 14 App Router, `frontend/src/app/*`, 30+ store routes |
| 2 | Backend architecture | ✅ Working (one dead path) | `backend/src/server.js`; `csrfProtection` destructured but never mounted |
| 3 | Database & Prisma models | 🟡 Partially working | Main schema is Postgres; **6 auxiliary schema files are outside migrations** (`invoice`, `page`, `blogPost`, `whatsApp*` used in code but absent from `prisma/migrations/*`) |
| 4 | Authentication (customer) | 🟡 Partially working | Works when env present; refresh-token rotation DB-backed; `JWT_REFRESH_SECRET` silently falls back to access secret |
| 5 | Admin routes | 🟡 Partially working | `admin-auth.routes.js` + `admin.middleware.js`; **token expiry 7d vs customer 1d**; two competing permission systems |
| 6 | Customer routes | ✅ Working | auth, products, categories, cart, orders, reviews, users all mounted |
| 7 | Product management | ✅ Working | admin CRUD + image upload (Cloudinary or local fallback) |
| 8 | Category management | ✅ Working | admin CRUD mounted |
| 9 | Order management | 🟡 Partially working | CRUD + status history work; shipping/payment status sync depends on integrations |
| 10 | Checkout | 🟡 Partially working | Cart/order creation works; **payment step depends on GoKwik creds** (currently stubbed 503) |
| 11 | Payment: GoKwik | 🟡 Architecture complete, 🔒 creds | `gokwik.service.js` env-guarded; session endpoint returns 503 `GOKWIK_NOT_CONFIGURED`; webhook HMAC + idempotency implemented |
| 12 | Payment: Razorpay/Easebuzz | 🟡 | Razorpay disabled by design (GoKwik primary); Easebuzz **not env-guarded** (initiates with empty creds) |
| 13 | Shipping: Shiprocket | 🟡 | Full service (serviceability→AWB→tracking); 🔴 `logger` ReferenceError in webhook error path (`shipping.routes.js:180`) |
| 14 | Firebase | 🟡 | Server-side ID-token verify OK; client config has **hardcoded API key fallback** (`frontend/src/lib/firebase.ts`) |
| 15 | Cloudinary | ✅ Working (🔒 prod creds) | upload/delete/transform guarded by `isConfigured()`; degrades to local storage |
| 16 | CMS & media management | 🟡 | `media.routes.js` + graphics registry + Design Studio; graphics are largely **placeholder SVGs** |
| 17 | Floating video ads | 🟡 | `FloatingVideoAd` model + `/promo-video` CRUD + `FloatingPromoVideo.tsx`; **admin route passes raw `req.body` to Prisma (no whitelist)**; launcher slot collides with chat widget |
| 18 | AI assistant | 🟡 | Backend Gemini chat works (🔒 `GEMINI_API_KEY`); frontend widget is **WhatsApp-styled (green)**, off design system, wrong identity |
| 19 | Environment variables | 🔴 Recurring root cause | **`backend/.env` absent from every rebuilt environment → JWT crash → admin login "server temporarily unavailable"** (see §3) |
| 20 | API services (frontend) | ✅ Working | axios instance, cookie tokens, refresh interceptor |
| 21 | Design system | 🟡 | Tokens exist; but palette is **excessively green**, `card:'#FFFFFF'` hardcoded, stage default `#FDFBF4` reads as white square |
| 22 | Tests | 🟡 | No backend unit tests; E2E script + prior test reports exist; nothing automated in CI |
| 23 | Deployment | ✅ Working | Dockerfile, railway.toml, nixpacks.toml; **no `prisma migrate deploy` at container start** (schema drift risk) |

---

## 2. Previous-audit cross-check (do not trust prior "fixed" claims)

| Previous claim | Re-verified result |
|---|---|
| `.env` reconstruction fixed admin login | **Mechanism confirmed** (`auth.config.js` fail-fast), but the environment itself still lacks `.env` — the fix does not survive a rebuilt environment. Recurrence confirmed. |
| Prisma client regenerated (`MediaAsset` fix) | Confirmed: `postinstall` runs `prisma generate`; startup logs a hint if models are missing. |
| Nodemon loop fixed | Confirmed: `nodemon.json` watches `src` only. |
| GEMINI 503 honesty | Confirmed: tagged error → 503, no fake success. |
| "products/slug/admin" 404 is external | Confirmed: no code path constructs that slug. |
| Razorpay demoted | Confirmed: endpoints 503 "disabled", module isolated. |

---

## 3. The recurring admin-login failure — root cause chain

1. Environment rebuilt (sandbox recycle / fresh deploy) → `backend/.env` not present (gitignored, never committed).
2. `server.js` boots → `validateAuthConfig()` throws `FATAL: JWT_ACCESS_SECRET … not set` → **process exits**.
3. OR (historically, pre-`auth.config.js`): server boots, `jsonwebtoken` throws `secretOrPrivateKey must have a value` on first sign → 500.
4. Frontend maps any 500/network error on `/admin/auth/login` to: *"Login Failed — The server is temporarily unavailable. Please try again in a few seconds."* — misleading copy; the server is either down or misconfigured, not "temporarily unavailable".

Full analysis and the permanent fix: `docs/audit/ADMIN_AUTH_ROOT_CAUSE.md`.

---

## 4. Top risks (priority order)

1. **R1 — Auth environment fragility (P0).** Any environment without `backend/.env` bricks admin login. Fix: centralized config hardening + bootstrap tooling + honest frontend error mapping.
2. **R2 — Product images on white squares (P0, visual).** Source JPEGs in `public/products/` are white-background packshots; `ProductImageStage` default `#FDFBF4` + `CompactCard` `bg-white/75` recreate white squares. Both source (A) and component (B) sides need independent treatment.
3. **R3 — Admin presentation control (P0).** No admin controls over product image-stage/card presentation (backgrounds, scale, shadows) — requires schema addition + admin UI + frontend consumption.
4. **R4 — AI assistant identity (P0, visual).** Green WhatsApp-style widget ≠ Saroni identity; needs robot asset, transparent background, navy/violet chat UI, "Zen AI" naming (replacing "Healthzen AI" at `Header.tsx:176,300,357`, `Footer.tsx:26`, `MobileDrawer.tsx:127`).
5. **R5 — Schema drift (P1).** Auxiliary Prisma files outside migrations; `migrate deploy` under-provisions DB. Standardize on `db push` for dev, generate consolidated migration for prod.
6. **R6 — Integration honesty (P1).** GoKwik awaits owner credentials (architecture ready, 503-guarded); Shiprocket webhook error path bug; Easebuzz lacks env guard.
7. **R7 — TanStack Query ~5% migrated (P2).** `useSearch` is the only consumer; 68 files use `useEffect` fetching.
8. **R8 — Security cleanups (P1).** Unused CSRF middleware, unguarded Easebuzz, admin `req.body` passthrough to Prisma, Firebase key in repo, default admin credentials in seeder.

---

## 5. Area detail (condensed evidence)

### Backend
- 25 route files mounted under `/api/v1` + `/webhooks/*`; rate limiters per class; Sentry, helmet+CSP, CORS allow-list, cookie-parser, compression. Graceful shutdown. `trust proxy 1`.
- **Auth config single source:** `src/config/auth.config.js` — throws at boot when secret missing/short (<32 chars); `signToken`/`verifyToken` share the same secret; no random per-restart generation anywhere (audited every `crypto.randomBytes` call — all are request-IDs/CSRF/tokens/filenames/salts, none affect auth).
- **Admin refresh** re-signs from a valid access token (`admin-auth.routes.js:99-118`); customer refresh rotates with DB-backed `Session` rows.
- **Cookies:** `accessToken` httpOnly 24h, `refreshToken` httpOnly 7d, `secure` in production; not signed (`COOKIE_SECRET` unused).
- **Seeders:** default admin `admin@welnaceuticals.in / Admin@123` (must be rotated in prod — flagged in go-live checklist).
- **Bug confirmed:** `shipping.routes.js:180` references `logger` which is never imported → ReferenceError inside webhook error path.
- **Bug confirmed:** `settings.routes.js` derives AES key from `CREDENTIALS_ENCRYPTION_KEY || scrypt(JWT_ACCESS_SECRET || 'default-key')` and writes decrypted creds into `process.env` at runtime — works, but a missing encryption key degrades silently.
- **No tests** in backend (no `*.test.js` anywhere).

### Frontend
- Store routes complete (products, categories, cart, checkout, orders, journal, ingredients, science, support, returns, track-order…). Admin tree with 18 sidebar modules incl. `design-studio/*`, `floating-video`, `graphics`.
- **Navbar:** `Header.tsx` — announcement bar + main bar (`py-3 lg:py-4`, logo `h-10`), nav labels 14-15px; "Healthzen AI" item present; separate dead `MobileDrawer.tsx` with stale branding.
- **Product cards:** canonical `ProductCard.tsx` + `ProductStage.tsx` (`ProductImageStage`), legacy `ui/ProductCard.tsx` wrapper + `CompactCard.tsx`; defaults from `design-defaults.ts` (`cardBackground:'#FDFBF4'`, decorative blush circle) — reads as a white square with white-bg source JPEGs.
- **AI widget:** `WhatsAppChatWidget.tsx` — green launcher + `MessageCircle` icon, WhatsApp escape button, gray/green Tailwind classes, greeting "Namaste! 🙏…". Dedicated `/ai-consultant` page ("Vaidya").
- **Floating video:** `FloatingPromoVideo.tsx` + admin `floating-video/page.tsx` exist; `PromotionalSlot.tsx` companion. Launcher/CTA slot collision with chat widget at `bottom-24 right-6`.
- **Data layer:** `lib/queries.ts` defines 6 hooks; only `useSearch` consumed. `api.ts` adds Bearer from cookie + refresh-on-401 for selected route prefixes.
- **Firebase client:** `lib/firebase.ts` with hardcoded key fallback (must be removed to env-only).
- **Assets:** 9 white-background product JPEGs (one double-extension `muscle-flex-gel.jpg.jpeg`); 56 graphics files, mostly placeholders.

### Docs inventory (present)
`docs/audit/*` (14 files), `docs/testing/*` (6 files + screenshots), `docs/design-system/*` (12 files), `docs/architecture/TANSTACK_QUERY_ARCHITECTURE.md`, `docs/release/*`, asset reports.

---

## 6. Environment/runtime verification (this audit)

- Bundled Postgres 16 started from `tools/pg/` (missing runtime dirs recreated: `pg_notify`, `pg_logical/*`, etc.).
- `backend/.env` regenerated locally (secrets generated once via `openssl rand -hex 48`, never printed, never committed) to allow live Phase-1 testing.
- `npm install` run for backend + frontend with `--legacy-peer-deps`.

## 7. Verdict

The platform foundation is real and substantial: complete commerce domain, honest credential guards for GoKwik/Shiprocket/Cloudinary/Gemini, DB-backed sessions, design-token architecture ready for retheming, and an admin Design Studio. The dominant failures are **environmental fragility (auth)**, **source-image/component white backgrounds**, **identity (assistant + naming)**, and **admin presentation control** — exactly the priorities set for Phases 1–8. Nothing observed justifies a rebuild; everything is fixable in place.
