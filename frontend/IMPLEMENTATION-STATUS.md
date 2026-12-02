# Saroni Wellness — implementation handoff

## Completed in this handoff

- Replaced three broken references to absent raster files with included, editable SVG artwork:
  - `/graphics/homepage/hero-main.svg`
  - `/graphics/campaigns/campaign-photo.svg`
  - `/graphics/brand/brand-story-photo.svg`
- Updated the homepage, campaign, brand-story and About page image references.
- Updated alt text so temporary illustrations are not misrepresented as photographs.
- Updated the central graphic registry and regenerated `GRAPHICS-ASSET-MAP.md`.
- Updated `GRAPHICS-REPLACEMENT-GUIDE.md` to explain that these are temporary vector illustrations.
- Confirmed every local `/graphics/...` reference found in `src` resolves to an existing file in `public`.

## Important limitations

- The three SVGs are temporary editorial botanical artwork. They are not real Saroni product photography, product packaging, commissioned lifestyle photography or generated photorealistic campaign images.
- The product packshot component intentionally renders generic labelled placeholder packs until genuine product images are supplied.
- The project README/integration notes identify the catalogue as sample data. Confirm the real EBNL/Saroni product catalogue, prices, sizes and claims before launch.
- No production payment gateway, shipping integration or email delivery should be assumed from this source package; review the existing integration notes and actual backend configuration.

## Verification status

- Static local-asset reference check: passed (0 missing `/graphics/...` paths).
- SVG XML parsing: checked separately during packaging.
- `npm install`: could not complete in this environment because package registry access timed out.
- Consequently, Next.js build, TypeScript project check, ESLint and browser screenshot QA have **not** been completed. Do not treat this handoff as build-certified or visually browser-verified.

## Integration

Extract the changed-files ZIP into the project root, preserving paths and allowing the listed files to overwrite their counterparts. Then run:

```powershell
npm install
npm run typecheck
npm run lint
npm run build
npm run dev
```

Open the local site and inspect at 1440px, 768px and 390px widths. Replace the temporary SVG art and sample product packshots with approved Saroni assets before production launch.
