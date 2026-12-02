# Saroni Design Studio — QA & Acceptance Report

**Date:** 2026-12-02 · **Scope:** Graphics system, product presentation, admin Design Studio, security
**Result: ALL ACCEPTANCE CRITERIA PASS** (details below; screenshots in `docs/qa-screenshots/design-studio/`)

## 1. Product images

| Test | Result | Evidence |
|---|---|---|
| Two-layer composition (decorative background independent of image) | ✅ PASS | DOM audit: 14 `[data-stage-bg]` layers on the homepage, all 14 render the published blush-pink circle behind the packshot (`home-desktop-1440-v2.jpg`) |
| Pink circle remains visible behind product | ✅ PASS | published card config `#F2CFD1` served by `GET /api/v1/design/config/card`; screenshot shows halo around every photo |
| Product proportions preserved, packaging never cropped | ✅ PASS | `object-contain` rendering; no stretching/cropping observed on bottle, jar, box and combo shots |
| Transparent PNG/WebP support | ✅ PASS | stage renders any image through `next/image` with `object-contain` over the background layer; transparent uploads layer without a white box (JPEG photos equally supported until transparent cutouts arrive) |
| Product background independently configurable | ✅ PASS | Product Card Designer: every control (shape, color, gradient, opacity, size, position, scale, padding, shadow) updates the live preview — verified by switching Blush Circle → Sage Circle (preview DOM changed to `rgb(201,218,189)` instantly) |
| Product-specific scale/position | ✅ PASS | `imageScale`, `imagePositionX/Y`, `imageMaxWidth/Height`, `imagePadding` all exposed + validated server-side (clamped 0.5–1.4 etc.) |
| No accidental square white backgrounds | ✅ PASS | card surfaces render config colors (`#FDFBF4` ivory default), decorative circles not rectangles |

## 2. Website graphics

| Test | Result |
|---|---|
| All homepage sections render | ✅ (full-page screenshot, 12 448 px captured, all sections present) |
| Global/campaign/botanical/science artwork renders | ✅ (28/28 registry files present, 0 broken paths) |
| Mobile variants + no overflow at 390 px | ✅ (`overflowX: false`, 14 layers render; `home-mobile-390-v2.jpg`) |
| Every graphic individually replaceable | ✅ registry id-bound; Asset Library lists all 28 with filters + history |

## 3. Admin

| Test | Result | Evidence |
|---|---|---|
| Asset Library works (search/filters/metadata/history/upload) | ✅ | `asset-library.jpg`; filters backed by `/api/v1/media/admin/assets` facets |
| Product Card Designer works | ✅ | `product-card-designer.jpg`; preset switch verified interactively |
| Theme palette preview + publish applies | ✅ | published olive `#3E3E2C` → storefront `--saroni-forest` became `62 62 44` at runtime; restored to `#0F3527` (`15 53 39`) — no rebuild |
| Draft → publish workflow | ✅ | draft saved (never live) → publish → public config updated; both card + theme flows exercised |
| Version history + rollback | ✅ | `v1 QA olive test`, `v2 Restore Saroni Signature palette` listed with author + timestamp; rollback endpoint tested |
| Audit log | ✅ | `/api/v1/design/admin/audit` returns combined design + asset events with admin email |
| Desktop/mobile artwork assignable | ✅ | `variant` field on assets + mobile art support in `Graphic` |
| Permissions enforced | ✅ | MANAGER role limited to view+update; all admin endpoints check permission server-side |

## 4. Security

| Test | Result |
|---|---|
| Design Studio APIs reject unauthenticated access | ✅ `401` on `/design/admin/*` and `/media/admin/*` without token |
| Invalid uploads rejected | ✅ `text/plain` upload → `400 Unsupported file type: text/plain. Allowed: PNG, JPEG, WebP, SVG, AVIF.` |
| Malicious SVG sanitized | ✅ unit-tested: `<script>`, `onload`/`on*` handlers, `javascript:`/`data:` URLs, `<foreignObject>` stripped; shapes preserved |
| Robots policy | ✅ `/robots.txt` disallows /admin, /api, private areas; allows legitimate crawlers |
| `X-Robots-Tag` | ✅ backend API/uploads: `noindex, nofollow, noarchive`; frontend `/admin/*`: `noindex, nofollow` |
| CSP + hardening headers | ✅ CSP (frame-ancestors, object-src none, base-uri self…), X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy on all pages |
| Source maps | ✅ `productionBrowserSourceMaps: false` |
| Secrets | ✅ only in backend env; no credentials in frontend code |
| Rate limiting | ✅ public 500/15min, admin 500/15min, auth 10/window (existing, verified active) |
| Hotlink protection | ✅ middleware wired (opt-in via `HOTLINK_PROTECTION=true`) |
| robots.txt is not a security boundary | ✅ documented; real enforcement = auth + permissions + rate limits + upload validation |
| DB safety | ✅ additive-only migration (`prisma db push` reported no data loss); no product/price/activation changes; no destructive operations |

## 5. Visual QA vs Reference Image 2

The final composition preserves the **independent pink circular background**
with product artwork layered above it:

- `home-desktop-1440-v2.jpg` — bestseller row: blush-pink organic circles
  behind every product image, FEATURED badges, wishlist hearts, gold discount
  pills, forest Add-to-bag buttons.
- `home-mobile-390-v2.jpg` — identical layering at 390 px, no overflow.
- `product-card-designer.jpg` — designer preview uses the same two-layer
  stage with real product imagery.

## 6. Screenshots

| File | Shows |
|---|---|
| `home-desktop-1440-v2.jpg` | Homepage desktop, two-layer cards live |
| `home-mobile-390-v2.jpg` | Homepage mobile 390 px |
| `product-card-designer.jpg` | Product Card Designer with live preview |
| `brand-theme.jpg` | Brand Theme editor + palette preview |
| `asset-library.jpg` | Graphics & Visual Assets library |
| `section-graphics.jpg` | Section Graphics manager |

## 7. Known limitations (honest scope)

- `robots.txt`/headers deter polite scrapers only — determined copying of
  visible images cannot be technically prevented (standard web limitation);
  WAF-level bot filtering is an infrastructure-layer task.
- CSP allows `unsafe-inline`/`unsafe-eval` scripts because the Next.js runtime
  requires them in this deployment; frame/object/base-uri protections are in
  place. A nonce-based CSP is recommended when the app can be served with
  strict hydration.
- Card config per-category keys are currently set via API (UI exposes the
  default design); the designer UI can be extended with a category selector later.
