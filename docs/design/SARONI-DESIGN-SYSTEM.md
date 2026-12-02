# Saroni Design System — Architecture

**Version 2.0 · December 2026**
The complete, centrally managed visual system for the Saroni Wellness platform:
a two-layer product presentation, a centralized graphics library, runtime-themable
design tokens, and the Admin Design Studio that controls all of it.

---

## 1. Core principle — independent layers

Every visual composition on the site is built from **independent, individually
replaceable layers**:

```
Section / Card composition
├── Layer 1  Decorative background   (circle / blob / arch / texture / tint)
├── Layer 2  Foreground object       (transparent packshot, illustration, photo)
├── Layer 3  Decorative elements     (botanicals, sparkles — optional)
├── Layer 4  Shadows / depth         (configurable)
├── Layer 5  UI chrome               (badges, wishlist, price, buttons)
└── Layer 6  Text / content
```

The product's decorative background (e.g. the soft pink circle) is **never**
part of the image file. When transparent product artwork is uploaded later, it
floats above the existing background automatically.

---

## 2. Product Image Stage (two-layer card composition)

`frontend/src/components/ProductStage.tsx` → `ProductImageStage`

| Prop | Meaning |
|---|---|
| `imageScale` | multiplier on the packshot (0.5–1.4) |
| `imagePositionX / Y` | packshot center position, % of stage |
| `imageMaxWidth / Height` | packshot bounding box, % of stage |
| `imagePadding` | extra inset inside the bounding box, % |
| `imageShadow` | drop-shadow under the pack |
| `preset` (backgroundShape) | organic-circle · organic-blob · arch · soft-square · transparent |
| `backgroundColor / 2` | decorative layer color / gradient stop |
| `backgroundGradient` | enable the gradient |
| `backgroundOpacity` | 0–1 |
| `backgroundSize` | background width, % of stage |
| `backgroundPositionX / Y` | background center, % |
| `cardBackground` | outer card surface color (or transparent) |
| `cardRadius` / `cardShadow` | card geometry |
| `badgePosition` / `wishlistPosition` | chrome positions |
| `priceColor` / `discountBadgeStyle` | price + discount styling |
| `hoverEffect` | lift · zoom · none |

Rendering rules: the packshot uses `object-contain` — proportions are always
preserved, packaging is never cropped, the background stays visible behind it.
Transparent PNG/WebP/SVG and plain JPEG photos all render correctly.

**Default config = the reference look**: soft blush-pink organic circle
(`#F2CFD1`) behind the pack. Admin-published config overrides it sitewide;
per-category overrides are supported (`card/default`, `card/<category-slug>`).

Used identically by: product cards (grid + carousel), compact cards, the hero
trio, campaign stage, and new-arrivals feature.

---

## 3. Design tokens (runtime themable)

`tailwind.config.js` maps every brand color to a CSS variable of RGB channels:

```js
forest: 'rgb(var(--saroni-forest) / <alpha-value>)'
```

`src/app/globals.css` defines the channels in `:root`
(`--saroni-forest: 15 53 39; …`). The **Brand Theme** editor publishes a new
palette and `DesignProvider` resets the variables on the document — the entire
site rethemes instantly, and Tailwind opacity modifiers (`bg-forest/10`) keep
working.

Theme keys: forest, forestLight, forestDark, forestPale, botanical, ivory,
mint, sage, champagne, goldLight, goldDark, turmeric, rose, terracotta, teal,
lavender, charcoal, bark.

---

## 4. Providers (storefront data flow)

```
DesignProvider  →  /api/v1/design/config/{card,theme,section}   (PUBLISHED only)
MediaProvider   →  /api/v1/media                                (DB graphic overrides)
```

- `useCardConfig(categorySlug?)` — resolved card config (defaults ← published default ← per-category)
- `usePublishedTheme()` — published palette (applied as CSS vars)
- `useSectionStyle(assetId)` — section artwork presentation overrides
- `useGraphicSrc(assetId)` — DB/Cloudinary URL for a graphic slot

Components never hardcode backgrounds or positions; they read configuration.

---

## 5. Graphics library

`frontend/public/graphics/` — every graphic is an individual asset with a
descriptive name, grouped by area:

```
brand/  campaigns/  global/  homepage/  ingredients/  journal/
science/  wellness-goals/  png/  (raster fallbacks)  …
```

Formats: SVG (editable vectors), PNG, WebP, JPG, AVIF (uploads allowed).
The registry (`src/lib/graphics.ts` + `backend/src/data/graphics-registry.json`)
binds each asset id to its slot geometry + target aspect ratio, so replacing a
file never changes layout.

---

## 6. Admin Design Studio

Extends the existing admin (no duplicate system). New permissions
`design:view · design:upload · design:update · design:publish · design:delete ·
design:theme:manage` are enforced **server-side** on every endpoint
(SUPER_ADMIN/ADMIN hold all; MANAGER holds view + update).

| Screen | Route | What it manages |
|---|---|---|
| Asset Library | `/admin/design-studio/graphics` | all graphic slots + product images: search, page/section/category/format filters, metadata, replacement history, upload, reset, bulk sync |
| Product Card Designer | `/admin/design-studio/product-card` | full card composition config with live previews (desktop/tablet/mobile) using real product imagery |
| Section Graphics | `/admin/design-studio/sections` | per-slot artwork replacement + presentation (scale, position, fit, overlay, tint) |
| Brand Theme | `/admin/design-studio/theme` | brand palette, saved presets, whole-page preview, publish + rollback |

### Publishing workflow (all four screens)

1. **Save draft** — nothing on the live site changes.
2. **Preview** — live preview inside the studio; theme can also be previewed on
   the whole admin page.
3. **Publish** — draft becomes live + an immutable revision snapshot is stored.
4. **Rollback** — restore any previous version (becomes a new version).
5. **Audit** — every save/publish/upload/reset records who and when
   (`DesignRevision` + `MediaAssetRevision` tables; `GET /api/v1/design/admin/audit`).

---

## 7. Data model (additive only)

- `MediaAsset` — slot → current URL (Cloudinary or local) + metadata
  (name, page, slot, variant, category, alt, createdBy)
- `MediaAssetRevision` — replacement history per asset
- `DesignConfig` — one DRAFT + one PUBLISHED row per `(kind, key)`, `data` JSON
- `DesignRevision` — publish snapshots + rollback source

No product data, prices, or activation flags are touched by the design system.

---

## 8. Security summary

- Uploads: MIME allowlist (PNG/JPEG/WebP/SVG/AVIF), 10 MB cap, safe extensions,
  **SVG sanitized** (script tags, event handlers, `javascript:`/`data:` URLs,
  `foreignObject` stripped before storage), ratio guard with explicit force.
- Authorization: every design/media admin endpoint checks Bearer token +
  `design:*` permission server-side; admin pages also send `X-Robots-Tag: noindex`.
- Response headers: CSP, X-Frame-Options, X-Content-Type-Options,
  Referrer-Policy, Permissions-Policy; API + uploads marked `noindex`.
- `robots.txt` disallows `/admin`, `/api`, private areas (courtesy, not a boundary).
- Hotlink protection middleware for `/uploads` (opt-in via `HOTLINK_PROTECTION=true`).
- Rate limits: public 500/15min, admin 500/15min, auth 10/window.
- No browser source maps in production; secrets only in backend env.
