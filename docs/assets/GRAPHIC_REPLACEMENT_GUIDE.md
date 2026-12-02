# Graphic Replacement Guide (Phase 3)

How to replace every graphic on the Saroni site **without touching component code**.

---

## 1. The three replacement mechanisms

| Type | Mechanism | Files |
|---|---|---|
| **Registry graphics** (botanical art, diagrams, decor) | Each is rendered by `<Graphic id="…"/>` reading `frontend/src/lib/graphics.ts`. Overwrite the file at `path` (keep the aspect ratio) or edit `path` in the registry. | `frontend/public/graphics/**`, `frontend/src/lib/graphics.ts` |
| **Product packaging** | DB rows point at `/products/<slug>.jpg` (served from `frontend/public/products/`). Drop the real packshot there with the exact name. If the file is missing or fails to load, `Packshot`/cards fall back to the generic SVG pack automatically. | `frontend/public/products/` |
| **Brand logos** | Header/footer/drawer reference `/saroni-wellness-logo.png` and `/saroni-wellness-icon.png`. Overwrite those PNGs (transparent background recommended). | `frontend/public/` |

## 2. Product packaging — exact replacement table

The DB (seeders) references these paths. Source files are in the Google Drive folder `18q2qB8phntNLmWPh1pcHFGd-9VIEidZV`; run `node scripts/install-product-images.mjs` from the repo root on a machine with normal internet, or download manually:

| Drive file name | Install as | Destination (full path) | DB product |
|---|---|---|---|
| `Muscle Flex Gel` | `muscle-flex-gel.jpg` | `frontend/public/products/muscle-flex-gel.jpg` | Muscle Flex Gel |
| `MAGICREAM` | `magicream.jpg` | `frontend/public/products/magicream.jpg` | MagiCream |
| `Cute n comely` | `cute-n-comely.jpg` | `frontend/public/products/cute-n-comely.jpg` | Cute-N-Comely (CNC) |
| `CALMCREAM resQ` | `calm-cream-resq.jpg` | `frontend/public/products/calm-cream-resq.jpg` | Calm Cream RESQ |
| `CALMCREAM` | `calm-cream.jpg` | `frontend/public/products/calm-cream.jpg` | Calm Cream |
| `ElectriQ Female` | `electriq-gel-for-women-with-gold.jpg` | `frontend/public/products/electriq-gel-for-women-with-gold.jpg` | ElectriQ Gel for Women (with gold) |
| `ElectriQ Men` | `electriq-gel-for-men-with-gold.jpg` | `frontend/public/products/electriq-gel-for-men-with-gold.jpg` | ElectriQ Gel for Men (with gold) |
| `Supportt Bones` | `supportt-bones-powder.jpg` | `frontend/public/products/supportt-bones-powder.jpg` | Supportt Bones Powder |
| `Supportt Joints` | `supportt-joint-powder.jpg` | `frontend/public/products/supportt-joint-powder.jpg` | Supportt Joint Powder |
| `Bandruff Shampoo` | unmatched — DB has `bandruff-cream` (a cream, not a shampoo). Save to `frontend/public/products/unmatched/` and decide. | — | — |
| `MSM Gummies` | unmatched — DB product is `msm-powder`. | `frontend/public/products/unmatched/` | — |
| `TopAce` | unmatched — no DB product with that slug yet. | `frontend/public/products/unmatched/` | — |

Rules: square or 1:1.2 images, ≥800px, white/transparent background, `.jpg` (or add `.png` twin + update the DB `images.url` via **Admin → Products** image manager — no seed edits needed).

## 3. Photography upgrades for the three temporary SVG scenes

| ID | Slot dimensions (source) | Aspect | What to shoot/provide | Where it appears |
|---|---|---|---|---|
| `HOME-HERO-01` | 1100×1500 | 4:5.45 | Hands holding botanical tea leaves / warm kitchen botanical scene, soft light | Homepage hero (arch mask), About |
| `HOME-CAMPAIGN-02` | 1600×1200 | 4:3 | Herbs on a teal surface, top-down editorial | Campaign stage, BrandStory, About |
| `BRAND-STORY-02` | 1600×1200 | 4:3 | Brand campaign botanical wide shot | BrandStory parallax layer |

Provide as `.webp` or `.jpg`, overwrite the registry path (e.g. replace `homepage/hero-main.svg` with `hero-main.jpg` **and** change `path` in `lib/graphics.ts`), keep the same registry ID so layout is untouched.

## 4. Decorative/botanical SVGs

All 28 SVGs are editable vectors (they came with the Saroni brand reference, open licence). To restyle: edit the SVG in place (same filename). To replace with new art: same filename, same viewBox, then regenerate `frontend/GRAPHICS-ASSET-MAP.md` via `node scripts/generate-asset-docs.mjs` inside `frontend/`.

## 5. Placeholder identifiers used in the UI

- `[PLACEHOLDER: PRODUCT_PACKSHOT_<SLUG>]` — rendered per product by `Packshot` (`data-placeholder="packshot"` on the SVG root; findable in DevTools).
- `[PLACEHOLDER: SARONI_PACKAGING_<DRIVE-FILE-NAME>]` — the twelve Drive files above.
- `[PLACEHOLDER: HERO_PHOTO]`, `[PLACEHOLDER: CAMPAIGN_PHOTO]`, `[PLACEHOLDER: BRAND_CAMPAIGN_HERO]` — the three registry art slots in §3.

## 6. Do NOT replace

- `saroni-wellness-logo.png`, `saroni-wellness-icon.png` (real brand assets — already correct).
- Anything under `backend/uploads/` (managed by the admin image uploader).


## 7. December 2026 graphics refresh
The photo slots now use:
- `frontend/public/graphics/homepage/hero-main.webp` — 1100×1500
- `frontend/public/graphics/campaigns/campaign-photo.webp` — 1600×1200
- `frontend/public/graphics/brand/brand-story-photo.webp` — 1600×1200

The SVG masters remain editable under `frontend/public/graphics/**`; PNG companion exports are under `frontend/public/graphics/png/**`. Replace a photo by overwriting its `.webp` at the same path and dimensions. Replace vector artwork by editing its original SVG; regenerate its PNG companion afterward.
