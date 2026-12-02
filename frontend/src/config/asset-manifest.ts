// Central asset manifest — single source of truth for image slots used by the
// storefront. Detailed docs: docs/assets/ASSET_INVENTORY.md and
// docs/assets/GRAPHIC_REPLACEMENT_GUIDE.md.
//
// Two categories:
//  - "registry" graphics are rendered through <Graphic id="..."/> which reads
//    frontend/src/lib/graphics.ts (dimensions, fit, fallback, status).
//  - "product packaging" images come from the database (product.images) and
//    resolve to /products/<slug>.jpg; missing files fall back to the branded
//    SVG placeholder pack rendered by <Packshot/>.

export type AssetStatus = "available" | "generated" | "placeholder";

export interface ManifestEntry {
  id: string;
  path: string;
  alt: string;
  page: string;
  section: string;
  status: AssetStatus;
  /** how to replace (docs/assets/GRAPHIC_REPLACEMENT_GUIDE.md) */
  replacement: string;
}

const registry = (id: string, path: string, alt: string, page: string, section: string, replacement: string): ManifestEntry => ({
  id,
  path,
  alt,
  page,
  section,
  status: "generated",
  replacement,
});

export const ASSET_MANIFEST: ManifestEntry[] = [
  registry("HOME-HERO-01", "/graphics/homepage/hero-main.svg", "Editorial botanical hero art (temporary SVG; replace with photograph)", "Home", "Hero", "Overwrite file at same path (1100×1500) or update lib/graphics.ts path"),
  registry("HOME-HERO-BG-01", "/graphics/homepage/hero-bg.svg", "Hero background waves", "Home", "Hero", "Edit SVG in place"),
  registry("HOME-HERO-02", "/graphics/homepage/hero-botanical.svg", "Parallax botanical sprig", "Home", "Hero", "Edit SVG in place"),
  registry("HOME-CAMPAIGN-01", "/graphics/campaigns/campaign-botanical.svg", "Campaign backdrop", "Home", "Featured campaign", "Edit SVG in place"),
  registry("HOME-CAMPAIGN-02", "/graphics/campaigns/campaign-photo.svg", "Campaign panel art (temporary SVG; replace with photograph)", "Home", "Campaign stage", "1600×1200 photo; flip registry path"),
  registry("BRAND-STORY-01", "/graphics/brand/brand-story.svg", "Brand story texture", "Home", "Brand story", "Edit SVG in place"),
  registry("BRAND-STORY-02", "/graphics/brand/brand-story-photo.svg", "Brand story art (temporary SVG; replace with photograph)", "Home", "Brand story", "1600×1200 photo; flip registry path"),
  registry("SCI-PLATE-01", "/graphics/science/botanical-science.svg", "Science plate", "Home/Science", "Saroni science", "Edit SVG in place"),
  registry("SCI-ANATOMY-01", "/graphics/science/ingredient-anatomy.svg", "Plant anatomy diagram", "Home/Science", "Plant anatomy", "Edit SVG in place"),
  registry("SCI-PROCESS-01", "/graphics/science/formulation-process.svg", "Botanical-to-ritual diagram", "Home/Science", "Illustrated overview", "Edit SVG in place"),
  registry("GLOBAL-SPRIG-A", "/graphics/global/sprig-a.svg", "Decorative fern sprig", "Global", "Heroes/footer", "Edit SVG in place"),
  registry("GLOBAL-SPRIG-B", "/graphics/global/sprig-b.svg", "Decorative olive branch", "Global", "Heroes/footer", "Edit SVG in place"),
  registry("GLOBAL-PATTERN-01", "/graphics/global/leaf-pattern.svg", "Repeating leaf tile", "Footer", "Background", "Edit SVG in place"),
  // wellness-goal art (also used for real backend categories via goalForSlug)
  registry("HOME-SLEEP-01", "/graphics/wellness-goals/sleep-calm.svg", "Lavender botanical", "Home/Categories", "Collection tiles / mega menu", "Edit SVG in place"),
  registry("HOME-GUT-01", "/graphics/wellness-goals/gut-health.svg", "Golden roots illustration", "Home/Categories", "Collection tiles", "Edit SVG in place"),
  registry("HOME-ENERGY-01", "/graphics/wellness-goals/energy-vitality.svg", "Green vitality illustration", "Home/Categories", "Collection tiles", "Edit SVG in place"),
  registry("HOME-IMMUNITY-01", "/graphics/wellness-goals/immunity.svg", "Terracotta botanical", "Home/Categories", "Collection tiles", "Edit SVG in place"),
  registry("HOME-HAIR-01", "/graphics/wellness-goals/hair-skin.svg", "Blush florals", "Home/Categories", "Collection tiles", "Edit SVG in place"),
  registry("HOME-JOINT-01", "/graphics/wellness-goals/joint-mobility.svg", "Teal grounding roots", "Home/Categories", "Collection tiles", "Edit SVG in place"),
  // ingredient field guide
  registry("ING-ASHWAGANDHA-01", "/graphics/ingredients/ashwagandha.svg", "Ashwagandha plate", "Home/Ingredients", "Botanical index", "Optional 900×1100 macro photo (transparent)"),
  registry("ING-TURMERIC-01", "/graphics/ingredients/turmeric.svg", "Turmeric plate", "Home/Ingredients", "Botanical index", "Optional 900×1100 macro photo (transparent)"),
  registry("ING-MORINGA-01", "/graphics/ingredients/moringa.svg", "Moringa plate", "Home/Ingredients", "Botanical index", "Optional 900×1100 macro photo (transparent)"),
  registry("ING-AMLA-01", "/graphics/ingredients/amla.svg", "Amla plate", "Home/Ingredients", "Botanical index", "Optional 900×1100 macro photo (transparent)"),
  registry("ING-BRAHMI-01", "/graphics/ingredients/brahmi.svg", "Brahmi plate", "Home/Ingredients", "Botanical index", "Optional 900×1100 macro photo (transparent)"),
  registry("ING-TULSI-01", "/graphics/ingredients/tulsi.svg", "Tulsi plate", "Home/Ingredients", "Botanical index", "Optional 900×1100 macro photo (transparent)"),
  // journal covers
  registry("JRN-01", "/graphics/journal/journal-calm.svg", "Journal cover — evening rituals", "Home/Journal", "Journal section", "Edit SVG in place"),
  registry("JRN-02", "/graphics/journal/journal-gold.svg", "Journal cover — turmeric", "Home/Journal", "Journal section", "Edit SVG in place"),
  registry("JRN-03", "/graphics/journal/journal-green.svg", "Journal cover — moringa", "Home/Journal", "Journal section", "Edit SVG in place"),
];

/** Product packaging slots pending real photography (Drive folder IDs in docs). */
export const PENDING_PACKAGING: { slug: string; path: string; source: string }[] = [
  { slug: "muscle-flex-gel", path: "/products/muscle-flex-gel.jpg", source: "Drive: Muscle Flex Gel" },
  { slug: "magicream", path: "/products/magicream.jpg", source: "Drive: MAGICREAM" },
  { slug: "cute-n-comely", path: "/products/cute-n-comely.jpg", source: "Drive: Cute n comely" },
  { slug: "calm-cream-resq", path: "/products/calm-cream-resq.jpg", source: "Drive: CALMCREAM resQ" },
  { slug: "calm-cream", path: "/products/calm-cream.jpg", source: "Drive: CALMCREAM" },
  { slug: "electriq-gel-for-women-with-gold", path: "/products/electriq-gel-for-women-with-gold.jpg", source: "Drive: ElectriQ Female" },
  { slug: "electriq-gel-for-men-with-gold", path: "/products/electriq-gel-for-men-with-gold.jpg", source: "Drive: ElectriQ Men" },
  { slug: "supportt-bones-powder", path: "/products/supportt-bones-powder.jpg", source: "Drive: Supportt Bones" },
  { slug: "supportt-joint-powder", path: "/products/supportt-joint-powder.jpg", source: "Drive: Supportt Joints" },
];
