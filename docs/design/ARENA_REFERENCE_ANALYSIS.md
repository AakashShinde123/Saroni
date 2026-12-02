# Saroni Design Reference Analysis (Phase 2)

Source: `saroni-wellness-website-development new.zip` — the Saroni design system AI-generated Saroni website (a complete Next.js 16 + Tailwind 4 project, treated as the **primary visual design reference**).

---

## 1. What the reference is

A full working site: 22 routes, 13 shared components, 25 original SVG graphics, a documented design system (`DESIGN-SYSTEM.md`), and a graphics registry (`src/lib/graphics.ts` → `GRAPHICS-ASSET-MAP.md`, `GRAPHICS-REPLACEMENT-GUIDE.md`). Because the reference is code (not screenshots), the replication below is **exact token-for-token**, not an estimate.

## 2. Design tokens (extracted verbatim from `src/app/globals.css` `@theme`)

| Token | Value | Used for |
|---|---|---|
| forest | `#103B2F` | headings, dark sections, primary buttons, footer |
| botanical | `#245C45` | accents, italic `<em>` highlights, hover state |
| ivory | `#F7F2E7` | page background, light text on forest |
| sage | `#B9CBAA` | soft decor blobs, muted fills |
| champagne | `#D8B978` | gold accents, `.btn-gold`, selection highlight |
| lavender | `#DCD5F2` | goal tile (sleep-calm), journal section |
| mint | `#D6E9D7` | bestsellers section, trust icons |
| turmeric | `#D6A33D` | star ratings |
| rose | `#E9C4C6` | review panel, decor |
| terracotta | `#C8754F` | cart badge, wishlist active |
| teal | `#78BDB5` | decor accents |
| charcoal | `#222A25` | body text |

Typography: **Fraunces Variable** with `font-variation-settings: "opsz" 144, "SOFT" 50` for `.display`; `<em>` inside display headings = italic weight 300. **Inter Variable** for UI. `.eyebrow` = 12px/600/0.22em uppercase. Sizes: `.h-hero` clamp(2.6rem→3.75rem), `.h-section` clamp(2.4rem→4.4rem).

Buttons: fully-rounded pills (`.btn`), variants `btn-forest`, `btn-gold`, `btn-ghost` (1.5px currentColor border). Hover = translateY(-2px). Fields: pill `.field` with botanical focus ring.

## 3. Signature visual devices (all ported)

1. **Organic shape system** — `om-arch`, `om-dome`, `om-blob-a/b`, `om-pebble`, `om-tile-0..5`, `om-panel-a/b/c` clip paths; liquid `.morph` product backdrops that reshape on hover; `OrganicBlob` (8 blob paths) + `OrganicWave` (4 wave dividers) + `OrganicImageFrame` (photo in organic mask with offset backdrop) + `OrganicBackground` (per-section blob presets: hero / goals / campaign / newArrivals / newsletter / page).
2. **Layered hero composition** — arch-masked art with offset champagne backdrop, floating ingredient pebbles, parallax botanical sprig, 3-product packshot trio with `hero-rise/unveil/grow` staggered entrances.
3. **3D campaign stage** — `stage-3d` perspective with `tilt-l/r/c` hover transforms, dual dashed spinning rings, radial ground shadow.
4. **Section rhythm** — curved wave dividers between ivory → mint → forest → lavender sections; overlapping panel B/C under panel A in the science block.
5. **Editorial colour tiles** — wellness-goal tiles in six colour directions with organic clip shapes + goal artwork.
6. **Motion engine** — IntersectionObserver `.reveal` + `[data-parallax]`; keyframes `rise/unveil/grow/sway/float/drift/spin-slow/pop/marquee`; `prefers-reduced-motion` fully honoured.
7. **Header** — announcement bar (forest, champagne accents), sticky ivory/92% blur header, inline search with live suggestions, mega menu (goal tiles + forest "Start here" panel), icon cluster with terracotta badges, organic mobile drawer with colour tiles.
8. **Footer** — forest background, wave top edge, leaf-pattern overlay (inverted), two blobs, sprig, 4 link columns + goals list + newsletter form + disclaimer.
9. **Honest placeholder packshot** — generic SVG jar/bottle with per-product label, explicitly not a real label.

## 4. Page-by-page structure (reference → Saroni implementation)

| # | Reference page | Section order | Saroni route | Status |
|---|---|---|---|---|
| 1 | Home | Hero → TrustStrip → Goals → Bestsellers → Campaign → IngredientIndex → Science → NewArrivals → Journal → BrandStory → Reviews → Newsletter | `/` | ✅ Rebuilt (same order) with real categories/products |
| 2 | Shop | PageHero + grid + filters | `/products` | ✅ Saroni hero + Saroni cards + existing filter/sort/pagination preserved |
| 3 | Category | PageHero + ProductCard grid | `/categories`, `/categories/[slug]` | ✅ Saroni tiles + Saroni hero |
| 4 | Product detail | Gallery + BuyBox + tabs | `/products/[slug]` | ✅ functional page harmonised (serif, pills, placeholder gallery) |
| 5 | Search | PageHero + grid | header SearchBox → `/products?q=` | ✅ adapted to existing architecture |
| 6 | Cart | line items + summary | `/cart` | ✅ functional page, palette harmonised |
| 7 | Checkout | multi-step form | `/checkout` (+ `/checkout/success`) | ✅ untouched logic, harmonised palette |
| 8 | Order confirmation | summary | `/orders/[id]` | ✅ existing |
| 9/10 | Login/Register | AuthShell | `/auth/login`, `/auth/signup`, `/auth/forgot-password` | ✅ existing two-panel design already matches Saroni mood; functionality preserved |
| 11 | Account | dashboard | `/account/**`, `/orders` | ✅ existing |
| 12 | Wishlist | grid | `/wishlist` | ✅ now uses Saroni ProductCard |
| 13 | About | PageHero + values | `/about` | ✅ was pre-ported; now compiles |
| 14 | Science | diagram panels | `/science` | ✅ NEW (port) |
| 15 | Ingredients | field guide | `/ingredients` | ✅ NEW (port) |
| 16/17 | Journal | cards + article | `/journal`, `/journal/[slug]` | ✅ NEW (port) |
| 18 | Contact | form | `/contact-us` | ✅ existing (backend gap documented) |
| 19 | FAQ | accordion | `/faq` | ✅ existing |
| 20 | Shipping & returns | policy | `/shipping-info`, `/returns-policy` | ✅ existing |
| 21/22 | Privacy/Terms | legal | `/privacy`, `/terms` | ✅ existing |
| — | (no reference) | — | `/admin/**`, `/support/**`, `/returns/**`, `/track-order`, AI pages | kept as-is (Saroni has no admin) |

## 5. Component mapping table

| Saroni component (reference) | Saroni file (this repo) | Adaptation |
|---|---|---|
| `components/Graphic.tsx` | `frontend/src/components/Graphic.tsx` | verbatim (registry identical) |
| `components/organic/index.tsx` | `frontend/src/components/organic.tsx` | verbatim; blob anim class renamed `drift-organic` to avoid Tailwind `animate-drift` clash |
| `components/MotionEngine.tsx` | `frontend/src/components/MotionEngine.tsx` | verbatim |
| `components/PageHero.tsx` (+`SectionHeading`) | `frontend/src/components/PageHero.tsx` | verbatim |
| `components/Packshot.tsx` | `frontend/src/components/Packshot.tsx` | adapted: `StoreProduct`, added **onError → placeholder** fallback |
| `components/ProductCard.tsx` (+AddToBag/PriceBlock/Wishlist) | `frontend/src/components/ProductCard.tsx` | adapted: `useCart` + `wishlistApi` instead of ref StoreProvider; links to `/products/[slug]` |
| `components/CompactCard.tsx`, `Carousel.tsx` | same paths | verbatim except link target |
| `components/ui/Icon.tsx` | `frontend/src/components/ui/Icon.tsx` | verbatim |
| `components/forms/NewsletterForm.tsx` | same | POSTs to real `/api/v1/support/contact`, honest error states |
| `components/forms/ReviewForm.tsx` | same | POSTs to real `/api/v1/reviews` (auth-gated, sign-in notice) |
| `components/Header.tsx` | `frontend/src/components/layout/Header.tsx` | rebuilt: real logo PNGs, `useCart`/`useAuth`, real categories in mega menu, real routes |
| `components/Footer.tsx` | `frontend/src/components/layout/Footer.tsx` | rebuilt with real Saroni links + legal + returns routes |
| `components/ui/Logo.tsx` (SVG wordmark) | **not used** — real Saroni logo PNGs kept | brand-asset priority |
| `lib/catalog.ts` | `frontend/src/lib/catalog.ts` | GOALS re-mapped to the **8 real backend category slugs**; added `adaptProduct` for API shape |
| `lib/journal.ts` | `frontend/src/lib/journal.ts` | verbatim (educational content) |
| `lib/format.ts` | `frontend/src/lib/format.ts` | verbatim; marked UI-only (backend is source of truth) |
| `globals.css` / `tailwind 4 @theme` | `globals.css` + `tailwind.config.js` (Tailwind 3) | full port with legacy key aliases |

## 6. Estimate honesty

Measurements in this document are **not estimates**: palette hexes, font stacks, class names, spacing and component code were read directly from the reference source. The only interpreted decisions are (a) goal-tile → real-category mapping and (b) which legacy palette keys alias which Saroni tokens — both documented above.
