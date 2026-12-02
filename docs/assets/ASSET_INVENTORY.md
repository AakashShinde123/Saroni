# Asset Inventory (Phase 3)

**Sources audited:** Saroni brand reference ZIP (`public/graphics/**` — 25 SVGs), Saroni project brand assets (`frontend/public/*.{png,svg}`, root `saroni_wellness_logo new UP.png`), product packaging (Google Drive folder `18q2qB8phntNLmWPh1pcHFGd-9VIEidZV` — 12 files, names listed in §4).

**Registry:** every graphic is registered in `frontend/src/lib/graphics.ts` and rendered only through `<Graphic id="…"/>`; the generated map lives in `frontend/GRAPHICS-ASSET-MAP.md`.

---

## 1. Brand logos & identity (ORIGINAL SARONI ASSETS — reused)

| File | Location | Used by | Status |
|---|---|---|---|
| `saroni-wellness-logo.png` | `frontend/public/` | Header (desktop wordmark) | ✅ original, reused |
| `saroni-wellness-icon.png` | `frontend/public/` | Header (compact), mobile drawer, footer, favicon/apple-touch | ✅ original, reused |
| `logo.png`, `logo.svg`, `logo-icon.svg`, `favicon.svg`, `og-image.png`, `hero-wellness.png` | `frontend/public/` | metadata/legacy | ✅ retained |
| `saroni_wellness_logo new UP.png` | project root | master brand file | ✅ retained |

The Saroni brand reference's own SVG wordmark (`components/ui/Logo.tsx`) was **deliberately not adopted** — the real Saroni logo takes priority per the source-of-truth rules.

## 2. Graphics reused from the Saroni brand reference ZIP (28 SVGs now in `frontend/public/graphics/`)

| Asset ID | Path | ViewBox | Kind | Used on |
|---|---|---|---|---|
| HOME-HERO-01 | `homepage/hero-main.svg` | 1100×1500 | hero art (arch frame) | Home hero, About |
| HOME-HERO-BG-01 | `homepage/hero-bg.svg` | 2400×1500 | hero background waves | Home hero |
| HOME-HERO-02 | `homepage/hero-botanical.svg` | 900×1100 | parallax botanical sprig | Home hero, About, Science |
| HOME-CAMPAIGN-01 | `campaigns/campaign-botanical.svg` | 2400×1400 | campaign backdrop | Featured campaign |
| HOME-CAMPAIGN-02 | `campaigns/campaign-photo.svg` | 1600×1200 | campaign panel art | Campaign stage, BrandStory, About |
| SCI-PLATE-01 | `science/botanical-science.svg` | 1200×1200 | rotating science plate | Home science, Science, Healthzen mega |
| SCI-ANATOMY-01 | `science/ingredient-anatomy.svg` | 1200×900 | plant-anatomy diagram | Home science, Science |
| SCI-PROCESS-01 | `science/formulation-process.svg` | 1400×1000 | botanical→ritual diagram | Home science, Science, Healthzen mega |
| BRAND-STORY-01 | `brand/brand-story.svg` | 1600×1200 | brand-story texture | BrandStory overlay |
| BRAND-STORY-02 | `brand/brand-story-photo.svg` | 1600×1200 | brand-story art (SVG) | BrandStory parallax, About |
| GLOBAL-SPRIG-A/B | `global/sprig-a.svg`, `sprig-b.svg` | 800×800 | decorative sprigs | heroes, footer, newsletter, mega menu |
| GLOBAL-PATTERN-01 | `global/leaf-pattern.svg` | 400×400 | repeating leaf tile | Footer overlay |
| HOME-SLEEP/GUT/ENERGY/IMMUNITY/HAIR/JOINT-01 | `wellness-goals/*.svg` | 800×800 | collection tile art | Home tiles, header mega, drawer, category tiles |
| ING-ASHWAGANDHA/TURMERIC/MORINGA/AMLA/BRAHMI/TULSI-01 | `ingredients/*.svg` | 900×1100 | botanical field-guide plates | IngredientIndex, Ingredients page, hero chips |
| JRN-01/02/03 | `journal/*.svg` | 1200×900 | journal covers | Journal section + article pages |

All 28 are **open-licence, self-made vector art from the Saroni brand reference** — reusable and editable; none are third-party stock. Where the reference originally used a stock photo (`hero-main.jpg`, `campaign-photo.jpg`, `brand-story-photo.jpg`), the shipped project already carried SVG illustrations; those files carry `status: generated-svg` in the registry and are listed in §5 for photographic replacement.

## 3. Generated / ported placeholder system (not an image file)

The **placeholder packshot** (`Packshot.tsx`) renders a generic labelled jar/bottle per product in code (SVG-in-JSX). It is the designated replacement point for all product photography — no broken images anywhere.

## 4. Product packaging images (Google Drive) — pending, with install script

Folder `18q2qB8phntNLmWPh1pcHFGd-9VIEidZV` (public) contains 12 packaging files:

`Bandruff Shampoo, CALMCREAM, CALMCREAM resQ, Cute n comely, ElectriQ Female, ElectriQ Men, MAGICREAM, MSM Gummies, Muscle Flex Gel, Supportt Bones, Supportt Joints, TopAce`

The sandbox's egress proxy blocks `drive.usercontent.google.com` content downloads (folder listing works; file bytes do not), so the images could not be fetched here. **`scripts/install-product-images.mjs`** (project root `scripts/`) downloads them and installs to `frontend/public/products/<slug>.jpg` for the five DB-referenced slugs (`muscle-flex-gel`, `magicream`, `cute-n-comely`, `calm-cream`, `calm-cream-resq`) plus the ElectriQ/Supportt slugs; ambiguous files go to `unmatched/`. Run locally: `node scripts/install-product-images.mjs`.

The five DB-referenced products currently point at `/products/<slug>.jpg`; until the files exist, the UI shows the placeholder pack (by design, no broken images).

## 5. Replacement targets (photographic upgrades for the temporary SVG art)

| Graphic ID | Current | Replace with | Priority |
|---|---|---|---|
| HOME-HERO-01 | editorial SVG illustration | real botanical-lifestyle photograph, 1100×1500 (4:5.45), arch-cropped | High |
| HOME-CAMPAIGN-02 | botanical SVG panel | real herbs-on-teal photo, 1600×1200 | Medium |
| BRAND-STORY-02 | botanical SVG panel | real brand campaign photo, 1600×1200 | Medium |
| ING-* (6) | field-guide SVG plates | optional macro ingredient photography, 900×1100 transparent | Low |
| all `public/products/*.jpg` | placeholder pack | official packaging shots (see §4) | **Critical** |

Replacement procedure: overwrite the file at the registry path (keep the aspect ratio) — **no component code changes needed**; or edit `frontend/src/lib/graphics.ts`. Regenerate the docs map with `node frontend/scripts/generate-asset-docs.mjs` (if present).


## December 2026 full graphics refresh
- Three generated editorial photo assets are now installed in the homepage, campaign, and brand-story slots.
- All 28 editable SVG masters are retained.
- 28 dimension-matched PNG companion exports are available under `frontend/public/graphics/png/`.
- Eight product packaging images from the supplied packaging archive are installed under `frontend/public/products/`.
- Official Saroni logo files are unchanged.
See `docs/assets/GRAPHICS_REFRESH_DEC_2026.md` and `docs/assets/PRODUCT_GRAPHICS_INSTALL_REPORT.md`.

---

# Design Studio era — inventory update (December 2026)

Verified against the live registry + database after the Design Studio rollout.

| Metric | Value |
|---|---|
| Managed graphic slots (registry, id-bound) | 28 |
| Shipped files present | 28 / 28 (0 missing) |
| SVG (editable vectors) | 25 |
| Raster (WebP/PNG) | 3 |
| Slots overridden via Cloudinary | 0 — all slots still serve shipped defaults |
| Product card decorative backgrounds | **CSS layers, not raster** — shape/color/gradient/opacity/size/position are Design Studio settings (`ProductImageStage`), so the pink circle can never be baked into an image |
| Product primary images | Cloudinary-backed per product via Asset Library → Product images |
| Asset metadata in DB | name, page, section, slot, category, variant (desktop/mobile), alt, createdBy + full replacement history (`MediaAssetRevision`) |
| Publish audit | every card/section/theme publish + asset upload/reset recorded with admin email + timestamp |

New sections of the system (see `docs/design/SARONI-DESIGN-SYSTEM.md`):
`DesignConfig` / `DesignRevision` tables power the draft → publish → rollback
workflow for card style, section artwork presentation and the brand theme.
