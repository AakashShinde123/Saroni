# Content & Graphics — how to change website content later

Everything on the storefront is deliberately **data-driven or isolated per-section**,
so you never have to hunt through random files to update copy or art.

## 1. Graphics & images (Cloudinary, database-backed)

All storefront artwork flows through one pipeline:

1. **Asset registry** — `backend/src/data/graphics-registry.json` defines every slot
   (id, page, aspect ratio, shipped default file).
2. **Admin → Content Studio → Asset Library** — upload replacement art per slot.
   Uploads go to **Cloudinary** (`welnaceuticals/graphics/...`) and the override URL,
   dimensions and Cloudinary public id are stored in the **`MediaAsset`** table with
   full revision history (`MediaAssetRevision`). If Cloudinary env vars are not
   configured the slot serves the shipped default from `/graphics/**` instead.
3. **Slots keep their shape** — every slot card shows its expected size/ratio, uploads
   are validated against the ratio (±5 %), and anything you see in the admin with the
   🖼 badge (`2400×1400 · 12:7 · landscape`-style chip) tells you exactly what art to
   prepare.

Graphic fields elsewhere in the admin use the same pattern (`GraphicUrlField`
component): campaign desktop/mobile banners, floating-video poster, category images,
site logo and favicon. Each shows the expected size, a live preview in the slot ratio
and a placeholder fallback when the URL is empty or broken.

**Adding a new graphic slot:** add an entry to `graphics-registry.json` (with its
aspect ratio) → it appears in the Asset Library automatically; nothing else to wire.

## 2. Homepage & page copy (text)

Homepage sections live as one isolated component each under
`frontend/src/components/home/` (e.g. `Bestsellers`, `FeaturedCampaign`,
`IngredientIndex`, `NewArrivals`, `TrustStrip`, `WellnessGoals`, `SaroniScience`).
`frontend/src/app/page.tsx` is just the ordered list of sections:

```tsx
<TrustStrip />
<WellnessGoals categories={categories} />
<Bestsellers products={bestsellers.slice(0, 10)} />
...
```

- **Remove a section:** delete its single line here (the "Forest, ocean, earth"
  storytelling block was removed exactly this way in Dec 2026).
- **Reorder sections:** move the line up or down.
- **Edit the words:** the copy sits inside the section component as plain JSX text —
  searchable by its first words.

## 3. Data-backed text you can change from the admin panel today

- **Store name, tagline, contact** — Admin → Settings (persisted as `Setting` rows,
  one per field key such as `storeName`, `logoUrl`, `faviconUrl`).
- **Campaign headline/subtitle/CTA** — Admin → Marketing & Promotions (each campaign
  is a `Campaign` row; the storefront renders them automatically by placement).
- **Floating video** — Admin → Floating Video Ads (`FloatingVideoAd` row).
- **Products, categories, reviews** — their own admin pages; the storefront lists
  render whatever is in the database.

## 4. Roadmap note (full text CMS)

The `Setting` table (key/value rows) is the natural home for a future "Site copy"
editor: every homepage section's strings could become Setting keys editable from a
single admin page, following the exact pattern the Settings page already uses. The
nav is already sectioned for this — a new "Content" section entry is a one-line add
in `frontend/src/components/layout/AdminSidebar.tsx`.
