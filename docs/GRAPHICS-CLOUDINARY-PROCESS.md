# Graphics × Cloudinary × Database — Complete Process Guide

**Saroni Wellness (Welnaceuticals)** — December 2026 refresh
This document explains the whole graphics pipeline: what was wrong before, what is
in place now, how every image reaches the site, and exactly how to run and use it.

---

## 1. What you asked for → what was done

| Request | What was implemented |
|---|---|
| Product images (square JPEGs) must **fit the product card shape** and show the **full image** | New shared `ProductStage` component — every product photo renders inside a fixed-aspect (1 : 1.05) rounded studio card with `object-contain`, so the whole photo is always visible, never cropped or stretched |
| **All product cards the same size** | Every card surface (bestsellers, products grid, compact cards, hero trio, campaign stage, new-arrivals) uses the same `ProductStage` with identical geometry |
| Hero area looked bad with square JPEGs | Hero product trio now renders three uniform floating studio cards; the hero photo slot now follows the registry (your new `hero-main.webp`) instead of the old hardcoded SVG |
| **All graphics + product images handled by Cloudinary; all other data in the database; both properly synced** | New `MediaAsset` table (Postgres/Neon) + `media.routes.js` API: uploads go to Cloudinary, the **Cloudinary URL is stored in the database**, and the storefront reads the DB and swaps the image in. One click "Sync all graphics → Cloudinary" pushes all shipped artwork |
| **Admin panel with a proper CMS for graphics, showing each slot's aspect ratio** | New **Admin → Graphics** screen: all 28 graphic slots grouped by section, each with live preview, aspect-ratio badge (e.g. `11:15 · portrait`), drag-&-drop upload, replace, reset, and a ratio guard that rejects wrong-shape files with a clear message |
| Graphics must **connect to their own section** (no more swapped art) | Every section now references its graphic by **asset id** through the registry — hero, campaign, brand story, about page. The old hardcoded `.svg` paths (which ignored your new `.webp` files) are gone |
| **Muscle Flex Gel showing a different image** | Root cause found: the old Cloudinary seeder assigned leftover photos **randomly** (`shuffle()`). Replaced with a deterministic slug→file mapping; 133 wrong rows were cleared from the live database and every product now gets exactly its own photo (or the honest placeholder pack) |
| Better colour combination sitewide | Full palette refresh (see §7) applied to the design tokens and 21 files |

---

## 2. The architecture — who owns what

```
┌────────────────────────────┐        ┌─────────────────────────────┐
│ CLOUDINARY                 │        │ POSTGRES (Neon)             │
│ storage only               │        │ source of truth             │
│                            │        │                             │
│ welnaceuticals/graphics/*  │◄───────│ MediaAsset                  │
│ welnaceuticals/products/*  │  URL   │  assetId  "HOME-HERO-01"    │
│                            │  stored│  url      res.cloudinary…   │
│                            │        │  width/height/section       │
│                            │        │                             │
│                            │        │ ProductImage                │
│                            │◄───────│  url (primary photo),       │
│                            │        │  isPrimary, sortOrder       │
└────────────────────────────┘        └──────────────┬──────────────┘
                                                     │ GET /api/v1/media
                                      ┌──────────────▼──────────────┐
                                      │ NEXT.JS STOREFRONT          │
                                      │ MediaProvider fetches DB    │
                                      │ overrides → <Graphic id>    │
                                      │ & <ProductStage> render     │
                                      │ DB URL, else local default  │
                                      └─────────────────────────────┘
```

**Rule: Cloudinary = files. Database = pointers. Registry = slot geometry.**

- Every graphic slot has a stable **asset id** (`HOME-HERO-01`, `ING-TULSI-01`, …)
  defined in `frontend/src/lib/graphics.ts` (mirror: `backend/src/data/graphics-registry.json`).
- The registry carries each slot's **target aspect ratio** — the layout never changes
  when you replace an image; only the pixels swap.
- The database `MediaAsset` row for that id stores the current URL (Cloudinary after
  an upload; a local `/graphics/...` path for shipped defaults).
- Product photos work the same way through the `ProductImage` table (one **primary**
  image per product → used by cards, hero trio, cart and product page alike).

---

## 3. How an image reaches the page (the full chain)

1. **You upload** in **Admin → Graphics** (drag & drop or file picker).
2. **Browser ratio guard** compares your file with the slot's registry ratio
   (5% tolerance). Wrong shape → clear warning, you can cancel or force.
3. **Backend `PUT /api/v1/media/admin/:assetId`** receives the file (multer),
   uploads it to **Cloudinary** (`welnaceuticals/graphics/<section>`), and if the
   Cloudinary-reported dimensions still break the ratio, the upload is deleted
   and rejected unless `?force=1`.
4. The **`MediaAsset` row is upserted** (url, public_id, width, height, format, bytes).
   The previous Cloudinary object is deleted — no orphaned files.
5. **Storefront**: `MediaProvider` fetches `GET /api/v1/media`; `<Graphic>` and
   `OrganicImageFrame` resolve `DB url → local default`. The new image is live on
   every page that uses that slot — instantly, no rebuild.

**Product photos** (`Admin → Graphics → Product images` → Upload / Replace):
`PUT /api/v1/media/admin/products/:productId/image` → Cloudinary
(`welnaceuticals/products`) → old primary rows removed → new `ProductImage` row
pinned `isPrimary: true, sortOrder: 0` → cards + hero + product page update together.

---

## 4. Using the Graphics CMS

Admin panel → **Graphics** (second item in the sidebar). Two tabs:

**Site graphics** — all 28 slots grouped by section
(Homepage hero · Wellness goal tiles · Campaign sections · Ingredient illustrations ·
Science diagrams · Brand story · Journal covers · Global decor).
Each card shows:
- live **preview** (current DB/Cloudinary image, or the shipped file)
- asset id (`HOME-HERO-01`) — stable, safe to reference
- **aspect-ratio badge** — e.g. `11:15 · portrait`, `8:5 · landscape`, `1:1 · square`
- fit rule (`cover` fills the slot; `contain` shows everything)
- **Upload / Replace** button + drag-&-drop
- **Reset** (when overridden) → deletes the Cloudinary object and DB row, back to default

**Product images** — every product with its current primary photo and a status badge
("Image set" / "No image — placeholder shows"). Upload replaces the primary image.

Top bar:
- **Cloudinary status pill** — green "connected" / amber "not configured"
- **Sync all graphics → Cloudinary** — one-time bulk push of every shipped default
  file to Cloudinary with `MediaAsset` rows (idempotent; re-runs skip what's done)

### Export tips per slot type
- `cover` slots (hero photo, campaign, journal, brand story): export **exactly at the
  badge ratio**; edges may be cropped by the organic mask.
- `contain` slots (ingredients, goal tiles, decor): keep transparency (PNG/WebP);
  the whole file is shown.
- Product photos: 1200 × 1200 square JPEG/WebP works perfectly — `ProductStage`
  shows the full photo on the ivory stage.

---

## 5. Cloudinary setup (the only missing piece)

The backend reports "Cloudinary not configured" until you set three variables in the
backend environment (Railway → Variables, or `backend/.env` locally):

```
CLOUDINARY_CLOUD_NAME=<your cloud name>
CLOUDINARY_API_KEY=<your api key>
CLOUDINARY_API_SECRET=<your api secret>
```

Where to find them: Cloudinary Console → **Settings → Access Keys**.

Then:
1. Restart the backend.
2. Admin → Graphics → the status pill turns green.
3. Click **Sync all graphics → Cloudinary** → every shipped graphic is uploaded
   (`welnaceuticals/graphics/<section>/<ASSET-ID>`) and linked in the DB.
4. Product photos: Admin → Graphics → Product images → upload per product, **or**
   run `cd backend && node src/seeders/sync-product-images.seed.js` which uploads
   everything in `frontend/public/products/` and maps it **1:1 by slug** (no randomness).

`next.config.js` already allows `res.cloudinary.com` for `next/image`, so nothing
else to change.

**Fallback safety**: if Cloudinary or the API is unreachable, the site still renders
from the shipped local files — the storefront never breaks.

---

## 6. Product images — deterministic mapping (the Muscle Flex Gel fix)

The old uploader picked **random** leftovers for unmapped products. The new
`backend/src/seeders/sync-product-images.seed.js` maps each slug to exactly its own
file:

| slug | file |
|---|---|
| `calmcream` / `calm-cream` | `calm-cream.jpg` |
| `calm-cream-resq` / `cc-99` | `calm-cream-resq.jpg` |
| `cute-n-comely` | `cute-n-comely.jpg` |
| `magicream` | `magicream.jpg` |
| `muscle-flex-gel` (+ size variants) | `muscle-flex-gel.jpg` |
| `electriq-gel-men` | `electriq-gel-for-men-with-gold.jpg` |
| `electriq-gel-women` | `electriq-gel-for-women-with-gold.jpg` |
| `supportt-bones` (+ flavour variants) | `supportt-bones-powder.jpg` |

Products **without** a dedicated file show the branded placeholder pack (with the
product's own name on the label) — never somebody else's photo. Add a photo any time
via Admin → Graphics → Product images. Run the seeder against the live DB:

```
cd backend && node src/seeders/sync-product-images.seed.js
```

Result on the live Neon database (already executed during this refresh):
`cleared=133` stale rows, `mapped=22` products — Muscle Flex Gel now returns exactly
`/products/muscle-flex-gel.jpg` from the API and shows it on the product page.

---

## 7. Colour refresh (2026 palette)

Same token names, richer values — applied in `frontend/tailwind.config.js` and
mirrored across 21 files:

| Token | Old | New | Use |
|---|---|---|---|
| forest | `#103B2F` | `#0F3527` | headings, primary buttons, dark sections |
| forest.light / leaf | `#245C45` | `#1D5C42` | hover states, secondary surfaces |
| botanical | `#245C45` | `#2E7D5B` | accents, eyebrow text, links |
| ivory | `#F7F2E7` | `#FAF6EB` | page background |
| mint | `#D6E9D7` | `#DCF0E1` | light section background |
| sage | `#B9CBAA` | `#B7CBA9` | organic blobs, borders |
| champagne | `#D8B978` | `#E0C37E` | gold accents, badges |
| turmeric | `#D6A33D` | `#D9A441` | warm highlights |
| terracotta | `#C8754F` | `#C4693F` | wishlist / warm accent |
| charcoal | `#222A25` | `#1F2620` | body text |

The hero gradient, campaign section, cards and admin sidebar all pick the new mix up
through the tokens, so the site reads deeper-green + warmer-gold overall.

---

## 8. Uniform product cards — how the fit works

`frontend/src/components/ProductStage.tsx` (new) is the single presentation for
product imagery:

- outer studio card: `aspect-[1/1.05]`, rounded organic corners, category-tinted gradient
- inner ivory "stage" plate + soft shadow halo
- photo: `object-contain` with 9% inset — **the full image is always visible**
- fallback: `Packshot` placeholder (branded, product's own name)
- used by: `components/ProductCard.tsx`, `components/ui/ProductCard.tsx`,
  `components/CompactCard.tsx`, hero trio (`HeroSections.tsx`),
  campaign stage (`CommerceSections.tsx`), new-arrivals feature

Because one component owns the geometry, **all product cards are identical in size
and shape everywhere**, and any future card automatically matches.

---

## 9. Aspect-ratio reference (all 28 slots)

| Slot group | Slots | Ratio | Orientation |
|---|---|---|---|
| Homepage hero | HOME-HERO-01 | 11:15 | portrait |
| | HOME-HERO-BG-01 | 8:5 | landscape |
| | HOME-HERO-02 | 9:11 | portrait |
| Wellness goal tiles | HOME-SLEEP/GUT/ENERGY/IMMUNITY/HAIR/JOINT | 1:1 | square |
| Campaign | HOME-CAMPAIGN-01 | 12:7 | landscape |
| | HOME-CAMPAIGN-02 | 4:3 | landscape |
| Ingredients | ING-ASHWAGANDHA/TURMERIC/MORINGA/AMLA/BRAHMI/TULSI | 9:11 | portrait |
| Science | SCI-PLATE-01 | 1:1 | square |
| | SCI-ANATOMY-01 | 4:3 | landscape |
| | SCI-PROCESS-01 | 7:5 | landscape |
| Brand | BRAND-STORY-01 / 02 | 4:3 | landscape |
| Journal | JRN-01 / 02 / 03 | 4:3 | landscape |
| Decor | GLOBAL-SPRIG-A / B, GLOBAL-PATTERN-01 | 1:1 | square |

The CMS shows the same badge on every slot, so you never have to memorise this table.

---

## 10. Running locally

```
# backend (port 4000)
cd backend
npm install
npx prisma generate
node src/server.js          # .env needs DATABASE_URL (+ JWT secrets, + Cloudinary)

# frontend (port 3000)
cd frontend
npm install
npm run build && npm start  # rewrites /api → http://localhost:4000
```

Local dev JWT/cookie secrets are included in `backend/.env` (marked
"local development secrets — replace in production"). Admin login for this
database: `admin@welnaceuticals.in` / `Admin@123` (change after first login).

**Deploy note (Railway)**: keep `DATABASE_URL`, the JWT secrets and the three
Cloudinary variables on the backend service; nothing else is required for the
graphics pipeline.

---

## 11. Verification performed (QA log)

- `next build` — clean compile, all routes built
- Backend live on :4000 — `/health`, `/api/v1/media`, `/api/v1/media/status` OK
- Homepage desktop — hero photo (new webp), palette, uniform trio, collections,
  bestsellers with uniform studio cards
- `/products` grid — uniform cards, full-image fit
- `/products/muscle-flex-gel` — shows its **own** photo, full fit
- Admin login → **Graphics CMS** — slot grid with ratio badges, Cloudinary status,
  Product images tab (86 products, status badges)
- **Sync loop test**: wrote a `MediaAsset` row for `HOME-HERO-02` → homepage DOM
  swapped to the DB URL immediately; row deleted afterwards
- Mobile 375 px — no horizontal overflow
