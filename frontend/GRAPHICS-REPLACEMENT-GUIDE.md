# GRAPHICS-REPLACEMENT-GUIDE

## Replace an illustration or photo
1. Find the asset in `GRAPHICS-ASSET-MAP.md` (or `src/lib/graphics.ts`).
2. Export your artwork at the target size (SVG preferred; WebP/PNG/JPG fine). Keep the same **aspect ratio** — the slot is sized from the registry `w`/`h`.
3. Save over the existing file in `public/graphics/<folder>/`, **or** save with a new name and update `path` in `src/lib/graphics.ts`.
4. Keep transparency for ingredient, category, hero-botanical and decorative assets (they sit on coloured organic shapes). Campaign, journal and photo assets are full-bleed.
5. If the pixel dimensions differ from the target, update `w` / `h` only if the aspect ratio changes.
6. Rebuild. No component edits are needed.

## Replace the placeholder product packshots
Placeholder packs are drawn by `src/components/Packshot.tsx`. To use a real packshot:
1. Put the transparent image at `public/graphics/products/<product-slug>.webp` (1200 × 1200, transparent).
2. Set the product's `image_url` in Postgres:
   `UPDATE products SET image_url = '/graphics/products/turmeric-gold-capsules.webp' WHERE slug = 'turmeric-gold-capsules';`
3. The hero, bestsellers, campaign, cards, cart and product page all pick it up. Never edit packaging artwork; supply the supplied photography unaltered.

## Regenerate the procedural SVGs
`node scripts/generate-graphics.mjs` rewrites every generated SVG (overwrites manual replacements — commit your replacements elsewhere or rename them first).
Then `node scripts/generate-asset-docs.mjs` refreshes `GRAPHICS-ASSET-MAP.md`.

## Stock photography
`hero-main.svg`, `brand-story-photo.svg`, and `campaign-photo.svg` are temporary generated botanical illustrations included to prevent broken image paths. They are not final commissioned photography or real Saroni product imagery. Replace them with approved Saroni campaign photography when available, preserving the documented aspect ratios and slot paths.
