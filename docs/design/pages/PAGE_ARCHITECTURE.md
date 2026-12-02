# Page architecture — storefront pages

Per-page design documentation matching the Saroni brand reference. Shared system: see `docs/design/DESIGN_SYSTEM.md`. Route audit: see `docs/implementation/PAGE_COMPLETION_MATRIX.md`.

---

## home.md — `/`

Saroni section order (identical to the reference): Hero → TrustStrip → Collections → Bestsellers → Featured campaign → Botanical index → Saroni science → New arrivals → Journal → Brand story → Reviews → Newsletter, joined by curved wave dividers (ivory → mint → forest → ivory → lavender → forest → ivory).

- **Hero** — split 42/58: left eyebrow + display heading with italic botanical accent + copy + two pill buttons + collection chips (real categories); right arch-framed hero art (champagne offset backdrop) + floating ingredient pebbles + parallax sprig + packshot trio of the first three featured products, `hero-rise/unveil/grow` stagger, wave bottom edge. Data: `productsApi.getAll` + `categoriesApi.getAll`; skeleton state while loading.
- **TrustStrip** — 4 facts (EBNL manufacturing, ingredient naming, MRP transparency, secure checkout) in a 4-col white grid on forest/10 card.
- **Collections** — organic `om-tile-*` blocks tinted by `goalForSlug` (real category slugs), live product counts from the API, artwork from the wellness-goal SVGs.
- **Bestsellers** — mint band, Carousel of Saroni ProductCards (featured products; falls back to first products).
- **Campaign** — forest band + campaign art; 3D stage with tilt hover, real featured product as hero packshot; Add-to-bag wired to CartContext.
- **Botanical index** — 6 arch-masked ingredient plates (educational, no claims).
- **Science** — panel-a forest block with numbered principles + rotating plate; overlapping panels B (anatomy) and C (process).
- **New arrivals** — dome feature tile (newest product) + 4 CompactCards + forest CTA tile.
- **Journal** — lavender band; 1 big + 2 small articles (static editorial, no claims).
- **Brand story** — forest parallax band with layered image frames + sprig.
- **Reviews** — real reviews if present; designed "real words only" empty state otherwise; review form → POST `/api/v1/reviews` (auth-gated notice).
- **Newsletter** — organic gradient panel with sprigs; form → `support/contact`, honest states.

Responsive: hero stacks (art above text), tiles collapse 12-col → 1-col with fixed heights, carousel remains swipeable, dividers scale.

## shop.md — `/products`

Saroni hero band (gradient, sprigs, display heading "Wellness, *thoughtfully made.*") → search field (also fed by header `?q=`) → sidebar filters (category/price/rating; drawer on mobile) → sort bar + result count → 2/3-col grid of Saroni ProductCards → pagination. All filter/sort/pagination logic unchanged from the original implementation.

## product-detail.md — `/products/[slug]`

Two-column: gallery (swipe, dots, thumbs; **placeholder-pack fallback** when a referenced image is missing) + info column (breadcrumb, serif title, PriceBlock with Save-N% pill, short description, key ingredients, quantity, add-to-bag, wishlist, pincode check, trust row). Tabs: description/ingredients/how-to-use/reviews (real review list + form). Below: Frequently-bought bundle, You-may-also-like grid (Saroni cards), sticky mobile add-to-bar.

## category.md — `/categories`, `/categories/[slug]`

Overview: forest Saroni hero (sprigs + wave) + organic colour tiles with counts. Detail: forest hero with category palette accents + wave into ivory + ProductCard grid + empty state.

## cart.md / checkout.md — `/cart`, `/checkout`

Existing logic kept (CartContext, AddressStep → PaymentStep). Visuals inherit Saroni tokens (ivory background, forest primary buttons, serif headings, champagne accents).

## account.md — `/auth/*`, `/account/*`, `/orders`, `/wishlist`

Auth: existing two-panel design (sage illustration panel + cream form panel), consistent with Saroni mood; all providers and OTP flows preserved. Account/orders/returns/support: existing dashboards, palette-harmonised. Wishlist: Saroni product grid with wishlist toggle states.

## about.md — `/about`

PageHero (botanical, tall) → story split with layered organic image frames → forest values band (3 pebble-masked value cards). Compiles after this project (previously broken imports).

## contact.md / faq.md / legal.md — `/contact-us`, `/faq`, `/privacy`, `/terms`, `/shipping-info`, `/returns-policy`

Existing pages, palette-harmonised. Contact posts to `/api/v1/contact` — backend gap documented (form shows honest error until the backend mounts a public route).

## ai-consultant.md — `/ai-consultant` (+ `/skin-diagnosis`, `/face-reading`, `/medical-reports`)

Existing Healthzen AI pages; header/footer link via the Healthzen mega menu (artwork tiles). Functionality untouched.

## admin.md — `/admin/**`

Existing admin app; ClientLayout bypasses storefront chrome. All admin pages keep working; the admin image manager is the correct tool for attaching real packaging photos to products.
