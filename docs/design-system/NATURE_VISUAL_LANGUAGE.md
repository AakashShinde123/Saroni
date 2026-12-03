# NATURE VISUAL LANGUAGE — 2026-12-02

> SARONI WELLNESS — Nature × Science visual evolution.
> Companion documents: `NATURE_GRAPHIC_PLACEMENT_MAP.md`, `ENVIRONMENT_COLOUR_TOKENS.md`,
> `../../frontend/GRAPHICS-ASSET-MAP.md` (machine-generated from `frontend/src/lib/graphics.ts`).

## 1. Purpose

The approved Saroni identity (Heritage editorial, organic shapes, Fraunces/Inter, botanical palette)
is preserved. This document defines how FOUR complementary natural environments — **Forest**,
**Ocean**, **Earth-minerals** and **Modern Science** — extend that identity so the brand reads as
*the science of nature*, not a plant-only website.

**Rule of one brand:** the environments are accents inside one design system. They share the same
type scale, radii (12px cards / 2–2.5rem editorial panels), organic masks (`om-*`), motion rules
(150–300 ms, respect `prefers-reduced-motion`) and accessibility bar (4.5:1 contrast) as the rest of
the site. No environment ever introduces its own components, fonts or shadows.

## 2. The four environments

| Environment | Represents | Signature artwork | Signature tints | Used for |
|---|---|---|---|---|
| **Forest** (`forest`) | Botanical intelligence — leaves, roots, canopy, light | `ENV-FOREST-01` | forest `#0F3527`, botanical `#2E7D5B`, sage `#B7CBA9`, forest-pale `#DCE9DA` | Botanical ingredients, herbal formulations, Skin Cure, General Health, haircare-style rituals |
| **Ocean** (`ocean`) | Marine science & hydration — waves, light rays, kelp, sea minerals | `ENV-OCEAN-01` | ocean `#267F9B`, ocean-deep `#0E3E50`, aqua `#8DD6D0`, seafoam `#DFF2EF` | Hydration stories, bathing rituals, Skin Care hero identity, campaign accents |
| **Earth** (`earth`) | Natural minerals — strata, crystals, salt, stone | `ENV-EARTH-01` | mineral `#D9C7A5`, sandstone `#A8A49A`, terracotta `#C4693F`, bark `#7A5530` | Mineral ingredients (Kala Namak, MSM, Gandhak preparations), Muscle Care, Pain Relief, Bone Care |
| **Science** (`science`) | Formulation intelligence — molecules, glassware, pharmacopoeial precision | `ENV-SCIENCE-01` | lavender `#DFD8F4`, violet `#6A58C4`, cream `#F6F1E7`, botanical ink | Ingredient education, science pages, Beauty & Skin Care and Sexual Health lavender accents, label literacy |

Honesty rule: **the ocean is a visual world only.** The current range contains no marine-derived
ingredients, so no marine ingredient entries exist anywhere in the UI; the ingredients page renders
an explicit "reserved shelf" empty state instead (`MARINE_NOTE` in `frontend/src/lib/nature.ts`).

## 3. Where each environment appears

- **Homepage** — hero keeps its approved sage composition and gains one aqua + one mineral blob and
  a mineral crystal pebble; category tiles carry per-category environment art and an env label;
  the new *NatureDimensions* section (banner + four `NatureOriginCard`s) introduces all four worlds;
  the ingredient index is grouped by origin; the science section adds a 3-up `ScienceVisualization`
  row (botanical extract / ocean / minerals).
- **Category pages** — hero tint, artwork and eyebrow switch to the category's environment
  (`GOAL_FOR[slug].environment`).
- **Products listing** — hero adopts the active category's environment (`SHOP-HERO-*` backgrounds).
- **Product details** — ingredient lines get origin badges derived from the label text
  (`originForIngredientText`), plus a four-worlds footer strip.
- **Ingredients page** — full origin grouping with a four-worlds quick-nav.
- **Science page** — four diagram panels (molecule, marine, mineral, laboratory).
- **Journal** — three new covers extend editorial imagery to ocean / mineral / science.

## 4. Component contract

Reusable components live in `frontend/src/components/nature/`:

| Component | File | Responsibility |
|---|---|---|
| `EnvironmentArtwork` | `EnvironmentArtwork.tsx` | Shared core: organic mask + backdrop + replaceable asset + fallback asset + lazy loading |
| `ForestBotanicalArtwork` / `OceanScienceArtwork` / `MineralEarthArtwork` / `ScientificIngredientArtwork` | `EnvironmentArtwork.tsx` | Environment-framed presets (arch / dome / blob / pebble) |
| `NatureEnvironmentHero` | `EnvironmentArtwork.tsx` | Full-bleed environment page hero with editorial text + CTAs |
| `NatureOriginCard` | `EnvironmentArtwork.tsx` | One environment as a layered visual card |
| `IngredientOriginSection` | `IngredientOriginSection.tsx` | Origin-grouped ingredient index with accessible tabs |
| `NatureEditorialBanner` | `NatureEditorial.tsx` | Four-environment editorial strip |
| `ScienceVisualization` | `NatureEditorial.tsx` | Diagram presentation panel (light/dark) |

Every component supports: **replaceable image assets** (registry id → Cloudinary override via
`MediaProvider`), **responsive dimensions** (aspect-ratio slots, never hard px), **background
configuration**, **image positioning** (`position` → object-position), **fallback assets**,
**lazy loading** (priority off by default) and **accessibility** (alt props, aria-hidden
decorations, keyboard-accessible tabs). `ProductStage`/`ProductCard` remain the canonical product
visual pipeline and are intentionally not duplicated.

## 5. Data layer

`frontend/src/lib/nature.ts` is the single source of truth for environment definitions
(`ENVIRONMENTS`), origin groups (`ORIGIN_GROUPS`), mineral/active ingredient entries
(`NATURE_INGREDIENTS`) and the label-text → origin classifier (`ORIGIN_RULES`).
Botanical product associations (`BOTANICAL_PRODUCTS`) were extracted from the real EBNL seed data
and can be regenerated with `/home/z/my-project/scripts/extract-ingredients.js` (see project scripts).

## 6. Anti-patterns (unchanged + extended)

- Do not use glassmorphism, gradient text, floating orbs, neural-network animations, emoji icons.
- Do not paint every page ocean-blue; each page carries ONE dominant environment plus neutrals.
- Do not invent ingredient claims, marine ingredients, or ingredient–product associations that are
  not in the product data.
- Do not place artwork outside the registry pipeline (`<Graphic id>` / `EnvironmentArtwork`);
  hardcoded image paths break CMS replaceability.
- Do not replace approved botanical sections; evolve them (see placement map).
