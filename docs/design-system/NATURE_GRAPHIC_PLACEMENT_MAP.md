# NATURE GRAPHIC PLACEMENT MAP — 2026-12-02

> Exact placement of every Nature × Science graphic added in the Dec 2026 evolution.
> Master table format follows `frontend/GRAPHICS-ASSET-MAP.md`; asset internals are documented
> there per-asset (regenerate with `node scripts/generate-asset-docs.mjs`).
> Every graphic is independently replaceable: Admin → Design Studio → Graphics (Cloudinary-backed,
> ratio-checked, revisioned) — no frontend code changes required.

Conventions: **Fit** = registry `fit`; **Loading** = `lazy` unless marked `priority`; all artwork
sits in decorative layers with `aria-hidden` unless it carries an `alt` (environment card art).

---

## 1. Homepage

### `ENV-BANNER-01` — NatureDimensions editorial banner
- **Component:** `NatureDimensions` (`frontend/src/components/home/NatureSections.tsx`)
- **Asset:** `/graphics/environments/env-editorial-banner.svg` (2400×1200, fit cover)
- **Background:** full-bleed artwork inside rounded-[2.5rem] card on ivory section
- **Desktop:** strip 1320×340, text overlay centred, gradient scrim 42%→2%→45%
- **Tablet:** 1320 wide, height 300
- **Mobile:** height 240, text overlay scales to clamp(2.2rem…)
- **Fallback:** forest gradient card (registry fallback)
- **Loading:** lazy · **Replace:** upload to asset id `ENV-BANNER-01`

### `ENV-FOREST-01` / `ENV-OCEAN-01` / `ENV-EARTH-01` / `ENV-SCIENCE-01` — four origin cards
- **Component:** `NatureOriginCard` via `NatureDimensions`
- **Assets:** `/graphics/environments/{forest,ocean,earth,science}-env.svg` (900×1100, fit contain)
- **Background:** cards tinted `linear-gradient(165deg, env.tint 0%, #FFFFFF 130%)`; artwork `backdrop={false}`
- **Desktop:** 4-up grid, art 4/4.6 aspect inside card padding
- **Tablet:** 2-up grid · **Mobile:** 2-up grid (compact description hidden)
- **Fallback:** tint card keeps label/tagline
- **Loading:** lazy

### Hero accents (approved hero preserved)
- `SCI-MINERAL-01` — small mineral pebble chip (`om-pebble`, 13% width, hidden < 640px)
- aqua blob `#8DD6D0` 0.32 + mineral blob `#D9C7A5` 0.35 (decorative OrganicBlobs)
- **Position:** within the hero visual composition only; never overlaps headline or CTAs

### Category tiles (WellnessGoals)
- Per-category art via `GOAL_FOR[slug].assetId` → `CAT-*` assets (see §4), bottom-right,
  40–52% of tile width, hover rotate −3° / scale 1.07; eyebrow appends `· {Environment}` label.

### Science section visualizations
- `SCI-LAB-01`, `SCI-MARINE-01`, `SCI-MINERAL-01` via `ScienceVisualization` (3-up grid, 4:3,
  light/dark panels); lazy; fallback = panel caption survives.

---

## 2. Categories

### Listing hero — unchanged approved forest hero; subtitle references the four worlds.
### Listing tiles — same `CAT-*` art mapping as homepage (§4).
### Category detail hero (`categories/[slug]`)
- `ENV-{environment}` artwork as a right-side 46%-width full-height layer at 40% opacity under a
  directional scrim; hero ground = `linear-gradient(115deg, env.deep → #0F3527)`
  (forest `#0F3527`, ocean `#0E3E50`, earth `#4E3610`, science `#2E2A55`).
- **Desktop:** 2-col impression (text left, art right) · **Tablet:** art fades to 25% ·
  **Mobile:** art hidden, hero keeps solid gradient (no overflow).
- Eyebrow = `{env.label} · {env.tagline}` tinted `ENV_ON_DARK[env]`.

---

## 3. Products

### Listing hero (`products/page.tsx`)
- `SHOP-HERO-FOREST-01` default; swaps to `SHOP-HERO-OCEAN-01` / `SHOP-HERO-EARTH-01` /
  `SHOP-HERO-SCIENCE-01` when a category filter is active (environment via `goalForSlug`).
- **Asset size:** 2400×900, fit cover, full-bleed behind the header block with an ivory scrim
  (85%→25% left→right) so text contrast ≥ 4.5:1. Sprigs stay for brand continuity.
- **Tablet/Mobile:** same asset, cover-cropped centre; decorations reduce to 60% opacity.

### Product details — ingredients tab (`ProductTabs.tsx`)
- Origin badge per ingredient line: pill tinted `${env.accent}22` with `env.deep` text;
  classification from `originForIngredientText(label text)` — no invented data.
- Footer strip `ENV-*` circular thumbs (48px) ×4 with labels; wrapped on 2 cols mobile.

---

## 4. Category tile artwork map

| Category slug | Environment | Asset id | File | Tile gradient (bg → bg2) |
|---|---|---|---|---|
| `skin-care` | ocean (blush + marine hydration) | `CAT-SKIN-BLOOM-01` | `cat-skin-bloom.svg` | `#F2CFD1 → #DE8F9A` (blush) |
| `beauty-skin-care` | science (lavender) | `CAT-BEAUTY-LAVENDER-01` | `cat-beauty-lavender.svg` | `#DFD8F4 → #8E80D0` |
| `skin-cure` | forest | `CAT-SKINCURE-FOREST-01` | `cat-skincure-forest.svg` | `#DCF0E1 → #8CC46B` |
| `muscle-care` | earth (minerals) | `CAT-MUSCLE-EARTH-01` | `cat-muscle-earth.svg` | `#E8DCC3 → #B99B6B` |
| `general-health` | forest (botanical mint + science motifs) | `CAT-GENERAL-SCIENCE-01` | `cat-general-science.svg` | `#CFE8C4 → #6FA354` |
| `pain-relief` | earth (mineral sand) | `CAT-PAIN-SAND-01` | `cat-pain-sand.svg` | `#F0B08C → #C4693F` |
| `bone-care` | earth (crystal lattice) | `CAT-BONE-LATTICE-01` | `cat-bone-lattice.svg` | `#EAD9B0 → #C0A25C` |
| `sexual-health` | science (muted lavender) | `CAT-SEXUAL-LAVENDER-01` | `cat-sexual-lavender.svg` | `#ECC9C4 → #C4808A` |

All tile art: 800×800 viewBox, fit contain, bottom-right placement, fallback = gradient + title.

---

## 5. Ingredients & Science pages

- Origin quick-nav: 48px circular crops of the four `ENV-*` artworks.
- Group headers: 80×96 rounded crops of `ENV-FOREST-01` / `ENV-EARTH-01` / `ENV-SCIENCE-01` / `ENV-OCEAN-01`.
- Mineral/active article art: `SCI-MINERAL-01` (4:3 rounded frame).
- Marine empty-state: `ENV-OCEAN-01` portrait (4/5, max 260px).
- Science page: `SCI-MOLECULE-01`, `SCI-MARINE-01` (dark panel), `SCI-MINERAL-01`, `SCI-LAB-01`
  in a 2×2 `ScienceVisualization` grid (4:3, lazy).

---

## 6. Journal

| Asset | File | Article | Placement |
|---|---|---|---|
| `JRN-04` | `journal-ocean.svg` | Hydration and the ocean within | card cover 4:3, wave/blob masks as existing covers |
| `JRN-05` | `journal-mineral.svg` | Minerals, from the ground up | same |
| `JRN-06` | `journal-science.svg` | How to read a formulation label | same |

---

## 7. Admin CMS mapping

Backend registry: `backend/src/data/graphics-registry.json` — 52 entries incl. all new assets with
`section` values `Nature environments`, `Nature editorial banner`, `Listing hero — {env}`,
`Science visualizations`, `Journal`, `Category — {name}`. `registryMeta()` maps these to CMS pages
(Homepage / Products / Categories / Science / Journal / Ingredients). Asset library facets list
them automatically; Cloudinary sync (`POST /api/v1/media/admin/sync-graphics`) publishes them once
Cloudinary credentials are configured.
