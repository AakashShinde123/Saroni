# Saroni Graphics Refresh — December 2026

## Scope
This refresh covers the full `frontend/public/graphics/` library, not just product packaging.

## New photo-led artwork installed
| Asset ID | File | Slot size | Intended context |
|---|---|---:|---|
| HOME-HERO-01 | `homepage/hero-main.webp` | 1100 × 1500 | Homepage / About editorial arch |
| HOME-CAMPAIGN-02 | `campaigns/campaign-photo.webp` | 1600 × 1200 | Featured campaign visual stage |
| BRAND-STORY-02 | `brand/brand-story-photo.webp` | 1600 × 1200 | Brand story background / parallax |

These are original generated editorial botanical still-life images. They contain no text, logo, product packaging, medical claims, or invented labels.

## SVG library
All 28 existing SVGs are retained as editable source artwork. PNG companion exports are available under `frontend/public/graphics/png/`, preserving each source's viewBox proportions and rendering at up to 2× scale (capped at 2400 px on the longest edge).

This keeps the vector masters editable while making raster exports available for workflows that need PNG.

## Existing sections covered
- Homepage: hero background, hero art, goals, campaign.
- Global: decorative sprigs and leaf pattern.
- Campaigns: campaign botanical backdrop and photo stage.
- Brand: story overlay and photo stage.
- Science: botanical science, anatomy, formulation process.
- Ingredients: six botanical field-guide illustrations.
- Wellness goals: six category illustrations.
- Journal: three editorial cover illustrations.

## Protected assets
- Official Saroni logo and icon remain untouched.
- Product packaging images remain separate under `frontend/public/products/`.
- No database records or product data were changed.

## Remaining visual work
The generated photo is a botanical editorial still-life treatment. If the brand later supplies approved campaign photography, replace the corresponding `.webp` file at the same path and dimensions. Do not fabricate official packaging, certifications, clinical evidence, or medical imagery.
