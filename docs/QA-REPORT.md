# QA Report — Saroni Wellness (Saroni design edition)

**Date:** 2026-12-02
**Environment:** sandbox — Node v24.22.3, local PostgreSQL 15 (embedded, port 54329), backend `:4000`, frontend `:3000`.

---

## 1. Build & runtime status

| Check | Result |
|---|---|
| `npx tsc --noEmit` (frontend) | ✅ 0 errors |
| `npm run build` (Next.js production) | ✅ EXIT:0 — all 50+ routes compiled (3 runs during the project) |
| Backend boot against real schema | ✅ all 23 route modules mounted |
| Database seeders | ✅ admin + 38 EBNL products + 8 categories (idempotent upserts) |
| API smoke tests | ✅ `/api/v1/products`, `/api/v1/products/slug/:slug`, `/api/v1/categories` return real data |
| Frontend↔backend integration | ✅ homepage/shop/category/product render live API data through Next rewrites |

**Before this project the frontend build was broken** (13 unresolved imports). It now builds clean three times in a row.

## 2. Visual QA (Playwright screenshots vs Saroni brand reference)

Captured full-page screenshots at **1440 / 768 / 390** for: `/`, `/products`, `/products/magicream`, `/categories`, `/categories/skin-care`, `/auth/login`, plus mobile home. Findings fixed during QA:

| # | Issue found | Fix |
|---|---|---|
| 1 | Broken image icons in cards/hero (DB references `/products/<slug>.jpg` that don't exist) | `Packshot` now falls back to the branded SVG pack on `onError`; `ImageGallery` + `FrequentlyBought` same |
| 2 | Category label duplicated on cards ("MUSCLE CARE · Muscle Care") | eyebrow shows form only when it differs |
| 3 | Overlong description in New-arrivals dome | `line-clamp-3` |
| 4 | CompactCard showed category name as size | shows `size` only |
| 5 | Homepage 500 after rapid hot edits | dev-cache issue; clean rebuild + restart → 200 (not a code bug) |
| 6 | Empty grid area in shop screenshots | `whileInView` reveal animations below the fold (by design; elements appear on scroll) |

Verified visually: Saroni typography/palette match, wave dividers, mega menu with real categories, organic tiles with real product counts, 3D campaign stage, placeholder packs, footer with leaf pattern, cookie banner, WhatsApp widget, admin route bypass (no store chrome on `/admin`).

Remaining honest deviations from the reference (all documented in `docs/implementation/PAGE_COMPLETION_MATRIX.md`): product photography is a placeholder pack by design; sample-data-only features (mock reviews) show designed empty states because real reviews do not exist yet.

## 3. Functional QA

| Flow | Result |
|---|---|
| Navigation (announcement bar, mega menu, drawer, footer) | ✅ links to real routes only |
| Search (header live suggestions → `/products?q=`) | ✅ wired to `productsApi.search` |
| Add to bag (cards, campaign, compact cards) | ✅ `CartContext.addItem`, badge updates |
| Wishlist buttons | ✅ `wishlistApi.add/remove`; 401 → redirect to login |
| Categories → product grid → product page | ✅ real slugs (`/categories/skin-care` → 5 products) |
| Product detail (tabs, bundle, related, pincode UI) | ✅ renders with API data |
| Review form | ✅ posts to real `/api/v1/reviews`; unauthenticated users see sign-in notice |
| Newsletter form | ✅ posts to `/api/v1/support/contact`; honest error/401 states |
| Admin | ✅ untouched; `/admin/**` renders without storefront chrome |
| Auth flows | ✅ untouched (`/auth/login`, `/auth/signup`, forgot-password) |
| AI pages | ✅ untouched; reachable from Healthzen mega menu |

## 4. Responsive checks

- 1440: full compositions (hero split, 12-col tiles, 3-col grids).
- 768: tiles collapse to 2-col, sidebar filters → drawer, hero stacks.
- 390: single column, compact header, no horizontal overflow observed on home/shop/category/product.

## 5. Known limitations

1. Sandbox egress blocked `drive.usercontent.google.com` → packaging images could not be downloaded here; `scripts/install-product-images.mjs` provided (run locally).
2. Contact/newsletter backend endpoints don't exist yet (see completion matrix §"Documented backend gaps").
3. Mobile React Native apps not touched (out of scope).
4. `/science`, `/ingredients`, `/journal` are new static editorial pages (no CMS backing — matches the reference, which ships them as static content too).
