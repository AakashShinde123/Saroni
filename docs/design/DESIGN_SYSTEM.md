# Saroni Design System (Saroni edition)

**Status:** implemented in `frontend/tailwind.config.js` + `frontend/src/app/globals.css` (Tailwind 3 port of the Saroni brand reference).

---

## 1. Colour

| Token | Hex | Legacy aliases (kept so older pages keep compiling) |
|---|---|---|
| `forest` | `#103B2F` (dark `#0B2A21`, light `#245C45`, muted `#6E8F7C`, pale `#DCE9D4`) | — |
| `botanical` | `#245C45` | `leaf`, `forest.light`, `success` |
| `ivory` | `#F7F2E7` | `dew` |
| `sage` | `#B9CBAA` | `fern`, `moss` |
| `champagne` | `#D8B978` | `gold` (light `#F0DDA8`, dark `#B8952E`) |
| `lavender` | `#DCD5F2` | — |
| `mint` | `#D6E9D7` | `moss.light` |
| `turmeric` | `#D6A33D` | — |
| `rose` | `#E9C4C6` | — |
| `terracotta` | `#C8754F` | — |
| `teal` | `#78BDB5` | — |
| `charcoal` | `#222A25` | — |
| neutral | `stone #5E6B60`, `muted #8A9488`, `border #DFE5D8`, `destructive #B44040` | — |

## 2. Typography

- **Display serif:** Fraunces Variable — `.display` class (`font-variation-settings: "opsz" 144, "SOFT" 50`; weight 400, -0.02em, line-height 1.02). Italic accents: `<em>` inside display headings (`.display em` = italic 300).
- **UI sans:** Inter Variable — body 16px/1.6.
- **Eyebrow:** `.eyebrow` (12px, 600, 0.22em, uppercase).
- **Scale:** `.h-hero` clamp(2.6rem, 3.9vw, 3.75rem) · `.h-section` clamp(2.4rem, 5.2vw, 4.4rem) · `text-display-xl/lg/display` in Tailwind config.
- h1–h3 default to the serif via `globals.css`.

## 3. Layout

- Container: `.container-page` — max-width **1320px**, padding `clamp(1.25rem, 3vw, 2rem)`.
- Section paddings: `py-14 md:pt-20` typical; hero `lg:min-h-[740px]`.
- Grid: 12-col tiles for goal sections; product grids 2/3-col; shop sidebar 248px.

## 4. Buttons

| Class | Look |
|---|---|
| `.btn` | pill, 0.95rem×1.7rem padding, 0.92rem/600, hover translateY(-2px) |
| `.btn-forest` | forest bg, ivory text, glow shadow; hover → botanical |
| `.btn-gold` | champagne bg, forest text; hover `#E6CB90` |
| `.btn-ghost` | 1.5px currentColor border; hover 35% white fill |

## 5. Fields

`.field` pill input (white/70 bg, forest/20 border) with botanical focus ring (`0 0 0 4px rgba(36,92,69,.15)`); `textarea.field` 1.5rem radius; `select.field` has custom chevron.

## 6. Cards & panels

- Product card: transparent article, **liquid `.morph`** gradient backdrop keyed to the collection palette, serif name, serif price + strike MRP + champagne `% off` pill, pill Add-to-bag.
- CompactCard: `rounded-[2rem]` white/75 blur ring-1 card.
- Panels: `.om-panel-a/b/c` organic clip paths; science/newsletter panels.
- Trust strip: `rounded-[2rem]` white grid, `gap-px bg-forest/10`.

## 7. Organic shapes

`om-arch`, `om-dome`, `om-blob-a/b`, `om-pebble`, `om-leaf`, `om-cloud`, `om-wave`, `om-tile-0..5`, `om-panel-a/b/c` — SVG clipPaths defined once by `<OrganicDefs/>` (in root layout). Blobs: `<OrganicBlob shape={0..7}/>`, waves: `<OrganicWave variant={0..3}/>`, frames: `<OrganicImageFrame/>`, masks: `<BotanicalMask/>`, backgrounds: `<OrganicBackground preset="hero|goals|campaign|newArrivals|newsletter|page"/>`.

## 8. Motion

- Scroll reveal: `.reveal` (+ `.reveal-scale/-left/-right`) with `--d` stagger, driven by `MotionEngine` (also `[data-parallax]`).
- Entrances: `.hero-rise`, `.hero-unveil`, `.hero-grow` with `--d`.
- Loops: `.sway`, `.float`, `.drift-organic`, `.spin-slow`, `.pop`.
- 3D: `.stage-3d` + `.tilt-l/r/c`.
- Mega menu: `.mega` + `.nav-item` hover, `menu-in` animation.
- All disabled under `prefers-reduced-motion`.

## 9. Components inventory (where to find them)

| Component | File |
|---|---|
| Header (announcement bar, search, mega, drawer) | `frontend/src/components/layout/Header.tsx` |
| Footer (waves, leaf pattern, newsletter) | `frontend/src/components/layout/Footer.tsx` |
| Graphic slot | `frontend/src/components/Graphic.tsx` + registry `frontend/src/lib/graphics.ts` |
| Organic shapes | `frontend/src/components/organic.tsx` |
| PageHero / SectionHeading | `frontend/src/components/PageHero.tsx` |
| Packshot (real image → placeholder pack) | `frontend/src/components/Packshot.tsx` |
| ProductCard / PriceBlock / AddToBag / WishlistButton | `frontend/src/components/ProductCard.tsx` and `frontend/src/components/ui/ProductCard.tsx` |
| CompactCard, Carousel, MotionEngine, Icon | same-named files under `frontend/src/components/` |
| Newsletter / Review forms | `frontend/src/components/forms/` |

## 10. States

- Loading: `.skeleton` (champagne-tinted shimmer), `SkeletonProductGrid`.
- Empty: designed empty states (reviews, wishlist, search).
- Errors: honest inline messages (newsletter/review/contact forms).
- Focus: `:focus-visible` 2px botanical outline.
- Badges: forest uppercase pill (featured), champagne pill (discount), terracotta count bubble (cart).
