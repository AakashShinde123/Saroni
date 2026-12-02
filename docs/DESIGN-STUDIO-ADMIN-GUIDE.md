# Saroni Design Studio — Admin User Guide

**Where:** Admin → Design Studio (Asset Library · Card Designer · Section Graphics · Brand Theme)
**Who:** Admins with `design:*` permissions (SUPER_ADMIN / ADMIN hold all; MANAGER can view + update metadata)

---

## 1. Graphics & Visual Assets (Asset Library)

The central place to manage every website graphic without touching code.

### Site graphics tab
- **Search** by asset id or name; **filter** by Page, Section, Category, Format.
- Each card shows: asset id, aspect-ratio + orientation, format, dimensions,
  desktop/mobile variant, page + section, and a Cloudinary badge when the slot
  has been overridden.
- **Upload / Replace** — click or drag a file onto the card. Uploads go to
  Cloudinary, the database row updates, the storefront swaps the graphic on the
  next load. Ratio guard: if your file's aspect ratio is >5% off the slot
  target you are asked to confirm (the layout keeps its shape regardless).
- **Reset** — return a slot to the shipped default file.
- **Details drawer** — edit metadata: name, alt text (SEO/accessibility),
  page, section/slot, category, variant (desktop/mobile). The History tab
  lists every replacement (who, when, old file).
- **Sync all → Cloudinary** — bulk-push every shipped default graphic to
  Cloudinary and link it in the database (skips slots already synced).

### Product images tab
- Upload one **primary image per product** (Cloudinary → ProductImage row,
  pinned as primary). It appears on cards, hero trio, and the product page.
- Transparent PNG/WebP packshots are ideal — they render over the decorative
  background automatically. Square JPEG photos also render correctly.

### Upload rules
| Rule | Value |
|---|---|
| Formats | PNG, JPEG, WebP, SVG, AVIF |
| Max size | 10 MB |
| SVG safety | scripts, event handlers, `javascript:`/`data:` URLs, `foreignObject` are stripped server-side |
| Audit | every upload/reset records admin email + timestamp |

---

## 2. Product Card Designer

Controls the two-layer product composition sitewide. The **decorative
background is an independent layer**; the product image sits above it.

- **Background presets** — Blush Circle (the reference look, default),
  Sage Circle, Gold Blob, Mint Arch, Soft Square, No Background.
- **Shape** — organic-circle / organic-blob / arch / soft-square / transparent.
- **Background** — color, gradient second stop, opacity (0–1), size (30–100%),
  X/Y position.
- **Product image** — scale (0.5–1.4), X/Y position, max width/height,
  padding, drop-shadow on/off. Images always render `object-contain`:
  proportions preserved, packaging never cropped.
- **Card surface & chrome** — card background, corner radius, shadow
  (none/soft/lifted), badge position, wishlist position, price color,
  discount badge style (gold/green/pink), hover effect (lift/zoom/none).
- **Live preview** — real product imagery at Desktop / Tablet / Mobile sizes.
  Every control updates the preview instantly.
- **Save draft** → nothing changes on the live site. **Publish** → applies
  sitewide and records a version. **Version history** with one-click Restore.

Per-category designs: save a draft with key = category slug
(currently via API: `PUT /api/v1/design/admin/config/card/<category-slug>`);
cards in that category then use the override.

---

## 3. Section Graphics

Manages section artwork **and how it sits inside the section**:

- Pick any graphic slot (Homepage hero, Campaign sections, Wellness goal
  tiles, Brand story, Journal covers, Science diagrams, Ingredient
  illustrations).
- **Replace artwork** — same upload pipeline as the Asset Library.
- **Presentation controls** — image scale (0.6–1.6), vertical position,
  fit (cover/contain), overlay opacity, background tint color.
- Live section preview; draft → publish per slot; version history + restore.

The storefront's hero/campaign frames read the published styles through the
Design Provider (`useSectionStyle`).

---

## 4. Brand Theme

- **Brand colors** — 18 tokens (forest family, botanical, ivory, mint, sage,
  champagne gold, turmeric, rose, terracotta, teal, lavender, charcoal, bark).
- **Saved palettes** — shipped presets (Saroni Signature / Editorial Wellness /
  Botanical Science) plus anything you save; one click to apply.
- **Palette preview** — buttons, badges, circles, campaign band rendered with
  your draft palette; "Preview on the whole admin page" applies it live.
- **Publish** → the storefront rethemes instantly (colors are CSS variables;
  no rebuild). **Rollback** restores any earlier version.
- Publishing a theme requires the `design:theme:manage` permission.

### Palette evaluation (design recommendation)
The Saroni Signature palette (Option A — Botanical Luxury: forest green,
botanical, warm ivory, muted gold) remains the strongest choice for harmony
with the pink reference cards, packaging readability, WCAG contrast on ivory
surfaces and brand consistency. Editorial Wellness (B) and Botanical Science
(C) are available as one-click presets in the theme manager. The **Blush
Circle** product background stays the default preset regardless of palette.

---

## 5. Publishing workflow (all four screens)

```
Edit → Save draft → Preview → Publish → (Rollback)
```
- Drafts never affect the live site.
- Every publish snapshots an immutable version with author + timestamp.
- Rollback publishes the old version as a NEW version (history is never lost).
- `GET /api/v1/design/admin/audit` (Asset Library shows it; also via API) lists
  the combined design + asset audit trail.

---

## 6. Permissions

| Permission | Grants |
|---|---|
| `design:view` | see designs, assets, histories, audit |
| `design:update` | save drafts, edit asset metadata |
| `design:upload` | upload/replace graphics (slots + product images, sync) |
| `design:publish` | publish + rollback card/section configs |
| `design:theme:manage` | publish the brand theme |
| `design:delete` | reset slots to shipped defaults |

All checks run **server-side** on every endpoint (Bearer token + permission);
frontend buttons are convenience only. SUPER_ADMIN/ADMIN hold all permissions;
MANAGER holds view + update.

---

## 7. API quick reference

```
# public (storefront)
GET /api/v1/design/config/card|theme|section

# admin (Bearer token)
GET   /api/v1/design/admin/overview
GET   /api/v1/design/admin/config/:kind
PUT   /api/v1/design/admin/config/:kind/:key            (draft)
POST  /api/v1/design/admin/config/:kind/:key/publish
GET   /api/v1/design/admin/config/:kind/:key/revisions
POST  /api/v1/design/admin/config/:kind/:key/rollback   { version }
GET   /api/v1/design/admin/audit
GET   /api/v1/media/admin/assets?q=&page=&section=&category=&format=
PATCH /api/v1/media/admin/assets/:assetId               (metadata)
GET   /api/v1/media/admin/assets/:assetId/history
PUT   /api/v1/media/admin/:assetId                      (multipart image)
DELETE /api/v1/media/admin/:assetId                     (reset)
POST  /api/v1/media/admin/sync-graphics
PUT   /api/v1/media/admin/products/:productId/image     (multipart image)
```

Environment for uploads: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`,
`CLOUDINARY_API_SECRET` (already configured in this deployment). Optional:
`HOTLINK_PROTECTION=true` + `HOTLINK_ALLOWED_HOSTS`.
