# Saroni Wellness — Project Audit (Phase 1)

**Date:** 2026-12-02
**Scope:** Full audit of the Saroni (Welnaceuticals) repository before the Saroni design system design-replication implementation.

---

## 1. Repository inventory

| Area | Technology | State found in |
|---|---|---|
| `backend/` | Node 20 + Express 4, Prisma 5, PostgreSQL | Complete. 23 route modules mounted in `src/server.js` under `/api/v1/*`. |
| `frontend/` | Next.js 14 App Router, Tailwind 3, framer-motion/`motion`, zustand, react-query | 52 page routes. **Did not build** — broken imports (see §3). |
| `mobile/` | React Native (customer-app, erp-app) | Not touched in this project (out of scope). |
| `docs/` | API/DATABASE/DEPLOYMENT/UAT reports | Present, retained. |
| Root scripts | `start.sh`, `start-dev.ps1`, `docker-compose.yml` (postgres 15) | Present, retained. |

## 2. Source-of-truth findings

### Design reference (`saroni-wellness-website-development new.zip` — the Saroni design system build)
- A **complete Next.js 16 + Tailwind 4 website**, not screenshots. It contains the full design system:
  - Palette: Forest `#103B2F`, Botanical `#245C45`, Ivory `#F7F2E7`, Sage `#B9CBAA`, Champagne `#D8B978`, Lavender `#DCD5F2`, Mint `#D6E9D7`, Turmeric `#D6A33D`, Rose `#E9C4C6`, Terracotta `#C8754F`, Teal `#78BDB5`, Charcoal `#222A25`.
  - Type: **Fraunces Variable** (display serif) + **Inter Variable** (UI), self-hosted via `@fontsource-variable/*`.
  - 25 hand-built SVG graphics (botanical illustrations, ingredient field-guide plates, science diagrams, journal covers, organic decorations) in `public/graphics/**` with a central registry `src/lib/graphics.ts`.
  - Organic-shape system (`src/components/organic/index.tsx`): SVG clip-paths (`.om-*`), liquid blobs, wave dividers, image frames.
  - Motion: CSS keyframes + one dependency-free `MotionEngine` (scroll reveal + parallax, reduced-motion aware).
- The Saroni catalogue is **sample data** (its `DESIGN-SYSTEM.md` states the starter was empty). The real Saroni catalogue lives in this repo's backend seeds.

### Existing project (this repo)
- Backend: 38 real EBNL products, 8 categories, seeded via `src/seeders/ebnl-products.seed.js` (upsert-by-slug, safe to re-run), plus `admin-user.seed.js`.
- Frontend architecture: client-side data fetching via `src/lib/api.ts` (axios, `/api/v1` rewrites to `BACKEND_URL`), `AuthContext` (JWT access/refresh cookies), `CartContext` (zustand-style store).
- A **previous partial port** had copied 3 Saroni home components + `lib/graphics.ts` into `frontend/src`, but:
  - The referenced shared components (`Graphic`, `PageHero`, `organic`, `Packshot`, `Carousel`, `CompactCard`, `ProductCard`, `ui/Icon`, forms) **did not exist**.
  - `src/lib/catalog.ts`, `src/lib/journal.ts`, `src/lib/format.ts` **did not exist**.
  - Design tokens (`tailwind.config.js`, `globals.css`) still used the old "Heritage Luxe" palette (#556B51 / #A16207) and Playfair/DM Sans.
  - `npm run build` **failed**: `Module not found: '@/components/Graphic'` etc.

## 3. Broken-state audit (before this project)

| Symptom | Cause | Resolution in this project |
|---|---|---|
| Frontend build fails | 13 unresolved `@/...` imports in `about/page.tsx` + 3 home sections | All shared components/libs created (see SARONI_DESIGN_REFERENCE.md §Mapping) |
| Homepage used old sections | `app/page.tsx` still pointed at `sections/Hero` etc. | Rewritten to the Saroni design system composition on real API data |
| Product images broken | Seeds reference `/products/<slug>.jpg` which were never present in `frontend/public/products/` | Graceful placeholder-pack fallback (SVG, per-product label) + install script for the real packaging images |
| `/api/v1/contact` 404 (backend has no public contact route; `support/contact` requires auth) | Backend gap | Frontend keeps the real endpoint and shows an honest error state; documented in PAGE_COMPLETION_MATRIX.md |
| No newsletter endpoint | Backend gap | Newsletter UI posts to `/api/v1/support/contact` when signed in; honest fallback message otherwise; documented |
| Design tokens pre-Saroni | Tailwind config + globals.css | Fully replaced with Saroni palette (legacy color keys retained as aliases so no page breaks) |

## 4. Functional preservation checklist (verified against code)

- ✅ All 52 existing routes kept; zero routes removed.
- ✅ `AuthContext` / `CartContext` / `wishlistApi` / `productsApi` / `categoriesApi` unchanged; new components consume them (no duplicate data layer).
- ✅ Admin area (`/admin/**`) untouched by the visual port (ClientLayout already bypasses store chrome there).
- ✅ Checkout flow (AddressStep → PaymentStep → order creation) untouched.
- ✅ AI experiences (`/ai-consultant`, `/skin-diagnosis`, `/face-reading`, `/medical-reports`) untouched.
- ✅ Database: no destructive operations. Local QA used a scratch PostgreSQL; the project `.env` (Neon) was never applied to writes from the sandbox.
- ✅ Env files: `.env` committed by the owner retains its values; nothing overwritten.

## 5. Gap list carried into the implementation plan

1. Design tokens + fonts → **done** (Saroni palette, Fraunces/Inter).
2. Missing shared components/libs → **done** (13 items).
3. Homepage Saroni composition on real data → **done**.
4. Header/footer Saroni rebuild with real contexts → **done**.
5. New Saroni pages: `/science`, `/ingredients`, `/journal`, `/journal/[slug]` → **done** (static editorial content).
6. Product image pipeline → **partially**: placeholder system done; real packaging images pending (Google Drive download blocked in sandbox; install script provided).
7. Backend gaps (public contact/newsletter endpoints) → **documented**, not invented.
8. Journal/CMS: homepage journal section is static editorial content; no CMS backing required by the PRD.
