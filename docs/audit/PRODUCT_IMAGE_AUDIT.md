# PRODUCT IMAGE ASSET AUDIT — Phase 6/8 (2026-12-02)

## Presentation system — PASS
`frontend/src/components/ProductStage.tsx` implements the spec's `ProductImageStage` concept: Layer 1 organic pastel backdrop (circle/blob/arch shapes; category-driven colors from Design Studio config) + Layer 2 `next/image object-contain` packshot with scale/position/shadow controls. **No white-square containers.** No CSS blend-mode fakery — originals are preserved (spec-compliant).

## Fallbacks — PASS
`Packshot.tsx` branded SVG placeholder pack renders when no photo exists; dead-URL fallback chain (Packshot.tsx:33-47, ProductStage.tsx:103-104). `lib/product-images.ts` deterministic per-product fallbacks; all local `/graphics/...` references verified to resolve to existing files in `public/` (static check: 0 missing).

## Category stage colors — mapped
Skin Care→blush/rose · Hair Care→sage · General Health→mint · Pain Relief→turmeric/champagne · Sexual Health→lavender · Premium→ivory+forest (driven by published Design Studio config, `design-defaults.ts:44-68`).

## Asset inventory findings
- Temporary editorial SVG artwork (hero/campaign/brand story) — flagged in `frontend/GRAPHICS-REPLACEMENT-GUIDE.md`; replace with real photography before launch.
- Product packshots are generic labelled placeholders until genuine product images are supplied (`IMPLEMENTATION-STATUS.md`).
- PDP gallery (`components/product/ImageGallery.tsx`) uses raw `<img>` instead of next/image — alignment task with image-optimization work (see PERFORMANCE_SEO_AUDIT).
- White-background originals: none damaged; none blended. Preserve originals; flag any that arrive white-boxed for designed-stage presentation only.

## Component set (spec §4 naming)
`ProductImageStage`(=ProductStage) ✓ · `Packshot`(ProductArtwork/Fallback) ✓ · `BotanicalDecoration` — covered by stage Layer-1 decorations + organic masks in globals.css; `ProductBackground` — stage config colors. Graphic registry + placement map: `frontend/GRAPHICS-ASSET-MAP.md` and `docs/design-system/GRAPHIC_PLACEMENT_MAP.md`.
