# GRAPHIC PLACEMENT MAP — Phase 5/7 (2026-12-02)

Authoritative machine-generated registry: `frontend/GRAPHICS-ASSET-MAP.md` (every asset, path, dimensions, usage). Replacement process: `frontend/GRAPHICS-REPLACEMENT-GUIDE.md`.

| Component | Asset | Path | Desktop | Mobile | Fit | Fallback |
|---|---|---|---|---|---|---|
| BotanicalHeroArtwork | hero-main.svg | /graphics/homepage/hero-main.svg | ~1200×900 4:3 | 800×1000 4:5 | contain | SVG inline |
| CampaignArtwork | campaign-photo.svg | /graphics/campaigns/campaign-photo.svg | full-bleed section | full-bleed | cover | SVG inline |
| BrandStoryPhoto | brand-story-photo.svg | /graphics/brand/brand-story-photo.svg | 2-col editorial | stacked | cover | SVG inline |
| ProductStage backdrops | CSS/config | Design Studio (Section Graphics) | aspect 1/1.05 | 1/1.05 | contain | organic gradient |
| Packshot placeholder | inline SVG | components/Packshot.tsx | per-stage | per-stage | contain | color block |

All major illustrations are replaceable without redesign (central registry `lib/graphics.ts`; Design Studio publishes section artwork slots → `/api/v1/design/config/section`). Three hero/campaign/brand graphics are temporary vectors — flagged for replacement with commissioned photography (not a design change).
