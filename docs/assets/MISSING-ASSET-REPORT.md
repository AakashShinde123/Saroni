# Saroni Wellness — Missing-Asset Report

**December 2026 · Design Studio milestone**

Nothing is broken: all 28 registered slots ship with brand-consistent placeholder
artwork and render correctly on every page. This report lists what still needs
**real final artwork**, in priority order, with exact specs.

## P1 — unlock the full product presentation (Reference look)

| Asset | Spec | Where to upload |
|---|---|---|
| **Transparent product packshots (every catalog product)** | PNG or WebP, 1:1, ≥500×500 px, transparent background, no baked-in shadow (shadow is added by the system) | Admin → Design Studio → Asset Library → **Product images** tab |
| HOME-HERO-01 hero artwork | 1100×1500 portrait, WebP/JPG | Asset Library → Homepage hero |

Transparent packshots are the single highest-value addition: today's square
JPEG photos render correctly (object-contain, never cropped), but transparent
cutouts make the product float over the blush-pink circle exactly like the
reference design — automatically, with no code or config changes.

## P2 — high-visibility marketing surfaces

| Asset | Spec |
|---|---|
| CAMPAIGN-IMMUNITY, CAMPAIGN-RITUAL | 1450×760 landscape campaign photography (WebP) |
| GOAL-ENERGY / IMMUNITY / SLEEP / DIGESTION / DE-STRESS / SKIN | 800×800 tiles (WebP), one per wellness goal |

## P3 — editorial & educational

| Asset | Spec |
|---|---|
| JOURNAL-AYURVEDA / RITUAL / SCIENCE | 1200×800 article covers (WebP) |
| ING-TURMERIC / ASHWAGANDHA / NEEM / BRAHMI / TRIPHALA / HOLY-BASIL | 800×800 ingredient illustrations |
| SCI-GUT / ADAPTOGEN / CURCUMIN | 800×800 scientific diagrams |

## P4 — decorative (lowest urgency)

| Asset | Spec |
|---|---|
| BRAND-LEAF, BRAND-ROOT, GLOBAL-LEAF-A/B, GLOBAL-WORLD-MAP | accent art; current SVGs are already on-brand |

## Rules for replacements

- Upload through the **Asset Library** (never edit source defaults for live changes).
- Respect the slot's aspect ratio (the uploader warns beyond 5% drift).
- Name files descriptively: `homepage-hero-botanical.webp`,
  `campaign-immunity-hero.webp`, `ingredient-turmeric.png`.
- Provide a mobile variant only when the composition must differ; tag it with
  the `variant` field in the asset drawer.
- Every replacement is reversible: **Reset** returns to the shipped default;
  the History tab lists previous files.
