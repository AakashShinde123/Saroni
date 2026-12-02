# MASTER DESIGN SYSTEM — Editorial Luxury + Botanical Science (2026-12-02)

Consolidates tokens verified from `frontend/tailwind.config.js` + `src/app/globals.css`. Homepage direction approved; no redesign.

## Color tokens (24 runtime-rethemable `--saroni-*` RGB-channel variables)
forest 15 53 39 (+light/muted/dark/pale) · botanical · sage 183 203 169 · ivory 250 246 235 · champagne 224 195 126 · rose/blush 236 201 196 · lavender 223 216 244 · mint 220 240 225 · turmeric · terracotta · teal · moss/bark/fern/dew/leaf · gold(+light/dark) · card #FFF · charcoal · stone · muted #8A9488 · border · destructive · success.
All Tailwind colors consume the CSS channels so Design Studio can retheme at runtime (`DesignProvider` publishes hexes → variables).

## Typography
Fraunces Variable (editorial serif, headings/display) + Inter Variable (sans, body/UI). `fontSize.display-*` responsive clamps; hierarchy maintained across pages.

## Spacing & layout
`--container-page: 1320px` (`container-page` class); grids: mobile 2-col, tablet 2-3, desktop 3-4 per page; whitespace-generous editorial sections; organic clip-path masks (globals.css:317-333); `.btn/.btn-forest/.btn-gold/.btn-ghost` component classes; `.field` inputs; `.skeleton` shimmer.

## Product cards — standardization status
`ProductImageStage` (two-layer stage) is the shared image system. Three card implementations exist (`components/ProductCard.tsx`, `components/ui/ProductCard.tsx`, `components/CompactCard.tsx`) — consolidation onto one card + the stage system is the remaining Phase 5 task (staggered desktop arrangement is applied on the hero trio only today).

## Page architecture & precedence
Page-specific rules (e.g. Design Studio's neutral enterprise styling) take precedence over master tokens where defined. Full component guidelines: `docs/design/DESIGN_SYSTEM.md`, `docs/design/SARONI-DESIGN-SYSTEM.md`.
