# ENVIRONMENT COLOUR TOKENS — 2026-12-02

> Complementary colour tokens for the Nature × Science environments.
> These tokens EXTEND the approved Saroni palette — they never replace existing design tokens.
> Defined in `frontend/src/app/globals.css` (both token layers) + `frontend/tailwind.config.js`.

## 1. Token architecture (unchanged)

- **Runtime layer** — `--saroni-*` variables hold RGB channel triplets so Tailwind opacity
  modifiers work and the Admin Design Studio can retheme at runtime.
- **Legacy layer** — `--color-*` hex variables used by component classes (`.btn`, `.om-*`, etc.).
- **Tailwind** — both layers are exposed via `rgb(var(--saroni-x) / <alpha-value>)` aliases.

## 2. New environment tokens

| Token | CSS var (RGB) | Hex | Tailwind | Usage |
|---|---|---|---|---|
| Ocean Blue | `--saroni-ocean` (38 127 155) | `#267F9B` | `ocean` | Marine section accents, badges |
| Ocean Light | `--saroni-ocean-light` (111 168 189) | `#6FA8BD` | `ocean.light` | Shallow-water illustration tones |
| Ocean Dark | `--saroni-ocean-dark` (20 85 107) | `#14556B` | `ocean.dark` | Dark marine panels |
| Ocean Deep | `--saroni-ocean-deep` (14 62 80) | `#0E3E50` | `ocean.deep` | Deep-sea editorial grounds |
| Aqua | `--saroni-aqua` (141 214 208) | `#8DD6D0` | `aqua` | Ocean accents on dark grounds |
| Seafoam | `--saroni-seafoam` (223 242 239) | `#DFF2EF` | `seafoam` | Ocean-tinted backgrounds |
| Mineral Sand | `--saroni-mineral` (217 199 165) | `#D9C7A5` | `mineral` | Earth section surfaces |
| Sandstone | `--saroni-sandstone` (168 164 154) | `#A8A49A` | `sandstone` | Stone backgrounds |
| Warm Cream | `--saroni-cream` (246 241 231) | `#F6F1E7` | `cream` | Science/editorial backgrounds |
| Blush | `--saroni-blush` (242 212 221) | `#F2D4DD` | `blush` | Skincare accents |
| Legacy hex layer | `--color-ocean`, `--color-ocean-light`, `--color-ocean-dark`, `--color-ocean-deep`, `--color-aqua`, `--color-seafoam`, `--color-mineral`, `--color-sandstone`, `--color-cream`, `--color-blush` | — | — | Mirrors of the above for component classes |

## 3. Approved tokens (unchanged — kept for reference)

Forest `#0F3527` · forest-light `#1D5C42` · forest-pale `#DCE9DA` · botanical `#2E7D5B` ·
ivory `#FAF6EB` · mint `#DCF0E1` · sage `#B7CBA9` · champagne `#E0C37E` · gold-light `#F2E2AE` ·
gold-dark `#B9902F` · turmeric `#D9A441` · rose `#ECC9C4` · terracotta `#C4693F` · teal `#6FB5AC` ·
lavender `#DFD8F4` · bark `#7A5530` · charcoal `#1F2620` · stone `#5E6B60` · border `#E2E7DB`.

Naming note: the brief's "Stone #A8A49A" is registered as **`sandstone`** because `stone` already
exists in the approved palette (`#5E6B60`, secondary text).

## 4. Environment palettes (composed for each world)

| Environment | Ground (dark) | Tint (light bg) | Accent | Ink on dark |
|---|---|---|---|---|
| Forest | `#0F3527` (forest) | `#DCE9DA` (forest.pale) | `#2E7D5B` (botanical) | `#E0C37E` (champagne) |
| Ocean | `#0E3E50` (ocean.deep) | `#DFF2EF` (seafoam) | `#267F9B` (ocean) | `#8DD6D0` (aqua) |
| Earth | `#4E3610` (bark-deep, inline) | `#F2E7D5` (inline) | `#7A5530` (bark) | `#D9C7A5` (mineral) |
| Science | `#2E2A55` (inline) | `#DFD8F4` (lavender) | `#6A58C4` (inline violet) | `#DFD8F4` (lavender) |

The canonical mapping used by components is `ENVIRONMENTS` in `frontend/src/lib/nature.ts`
(`deep` / `accent` / `tint` / `ink` per environment). Inline hexes for earth/science grounds are
kept there and in the category hero map (`ENV_ON_DARK`) rather than as global tokens, because they
appear only in environment heroes.

## 5. Controlled-palette rule

- Each page carries **one dominant environment + neutrals**; never all four at full strength.
- Environment colours are accents to the approved ivory/forest/charcoal base, e.g.
  `background: env.tint → ivory` gradients, badges at `${accent}22` with `${deep}` text.
- Contrast: all text-on-tint combinations keep ≥ 4.5:1 (e.g. `#14556B` on `#DFF2EF`,
  `#4E3610` on `#F2E7D5`, `#2B2760`-range `env.deep` values on `${accent}22` pills).
- Category tile gradients keep their approved bg/bg2 pairings (see `GOAL_FOR` in
  `frontend/src/lib/catalog.ts`); only Muscle Care moved to the mineral pair `#E8DCC3 → #B99B6B`
  as directed by the brief's category identity examples.
