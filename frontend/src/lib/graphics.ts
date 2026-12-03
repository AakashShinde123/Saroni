/**
 * CENTRAL GRAPHIC ASSET REGISTRY
 * ------------------------------
 * Every graphic on the site is rendered through <Graphic id="..." /> which
 * reads this registry. To replace artwork: overwrite the file at `path` (keep the
 * aspect ratio) or change `path` here. No component code changes required.
 * GRAPHICS-ASSET-MAP.md is generated from this file:
 *   node scripts/generate-asset-docs.mjs
 *
 * NOTE: this file must stay import-free so it can be read by scripts/generate-asset-docs.mjs.
 */

export type GraphicKind =
  | "hero-bg" | "hero-botanical" | "category" | "ingredient" | "diagram"
  | "campaign" | "journal" | "decor" | "brand" | "photo"
  | "environment" | "molecular";

export type GraphicAsset = {
  id: string;
  path: string;
  /** exact desktop target source size (the layout slot aspect ratio) */
  w: number;
  h: number;
  kind: GraphicKind;
  /** actual size of the file currently in place ("vector" for SVG) */
  actual: string;
  usage: string;
  display: string;
  position: string;
  layer: string;
  background: string;
  desktop: string;
  tablet: string;
  mobile: string;
  fit: "contain" | "cover";
  /** what shows if the file is replaced/missing */
  fallback: string;
  /** current status honesty flag */
  status: "generated-svg" | "generated-photo" | "stock-photo" | "placeholder";
};

/** Tablet / mobile source targets from the brief (section 9A) */
export const KIND_TARGETS: Record<GraphicKind, { tablet: string; mobile: string }> = {
  "hero-bg": { tablet: "1400 × 1200", mobile: "1080 × 1440" },
  "hero-botanical": { tablet: "600 × 750", mobile: "450 × 600" },
  category: { tablet: "600 × 600", mobile: "500 × 500" },
  ingredient: { tablet: "650 × 800", mobile: "500 × 650" },
  diagram: { tablet: "900 × 700", mobile: "750 × 900" },
  campaign: { tablet: "1500 × 1100", mobile: "1080 × 1440" },
  journal: { tablet: "900 × 700", mobile: "750 × 950" },
  decor: { tablet: "600 × 600", mobile: "400 × 400" },
  brand: { tablet: "1200 × 900", mobile: "900 × 1200" },
  photo: { tablet: "900 × 1200", mobile: "750 × 1000" },
  environment: { tablet: "700 × 850", mobile: "600 × 750" },
  molecular: { tablet: "900 × 700", mobile: "750 × 900" },
};

const SVG = "generated-svg" as const;

const goal = (
  id: string, file: string, usage: string, bg: string,
): GraphicAsset => ({
  id, path: `/graphics/wellness-goals/${file}`, w: 800, h: 800, kind: "category", actual: "vector (viewBox 800×800)",
  usage, display: "Large tile ≈ 230×230 · medium ≈ 190 · small ≈ 160 (35–50% of tile area)",
  position: "Bottom-right of tile, may overflow tile edge by ~6%", layer: "Above tile gradient, below tile text link focus ring",
  background: bg, desktop: "45% of tile width, hover: scale 1.06 + rotate 3°", tablet: "42% of tile width", mobile: "40% of tile width, never overlaps title",
  fit: "contain", fallback: "Tile keeps its gradient + title; illustration area stays empty", status: SVG,
});
/** Environment-aware category tile artwork (lives in /graphics/environments/). */
const goalArt = (
  id: string, file: string, usage: string, bg: string,
): GraphicAsset => ({ ...goal(id, file, usage, bg), path: `/graphics/environments/${file}` });
const ing = (id: string, file: string, name: string, bg: string): GraphicAsset => ({
  id, path: `/graphics/ingredients/${file}`, w: 900, h: 1100, kind: "ingredient", actual: "vector (viewBox 900×1100)",
  usage: `${name} botanical illustration`, display: "Desktop 220–300px high · tablet 180–240 · mobile 140–200",
  position: "Centred inside botanical arch mask", layer: "Above arch tint, below caption",
  background: bg, desktop: "Fills arch (9:11), 260px high", tablet: "3-up grid, 220px high", mobile: "2-up grid, 170px high",
  fit: "contain", fallback: "Arch shows tint colour only", status: SVG,
});
const jrn = (id: string, file: string, usage: string): GraphicAsset => ({
  id, path: `/graphics/journal/${file}`, w: 1200, h: 900, kind: "journal", actual: "vector (viewBox 1200×900)",
  usage, display: "Large card ≈ 760×420 crop · small ≈ 400×300", position: "Top of article card", layer: "Base layer of card, wave mask on bottom edge",
  background: "Full-bleed artwork (contains own background)", desktop: "4:3 frame, wave-bottom mask", tablet: "4:3 frame", mobile: "4:3 frame, full width",
  fit: "cover", fallback: "Card shows forest-green fill", status: SVG,
});
/** Nature × Science environment artwork (Forest · Ocean · Earth-minerals · Science). */
const env = (
  id: string, file: string, usage: string, w: number, h: number,
  background: string, desktop: string,
): GraphicAsset => ({
  id, path: `/graphics/environments/${file}`, w, h, kind: "environment", actual: `vector (viewBox ${w}×${h})`,
  usage, display: desktop, position: "Per-section placement (see NATURE_GRAPHIC_PLACEMENT_MAP.md)",
  layer: "Decorative layer per placement", background,
  desktop, tablet: "Scales proportionally, cropped centre", mobile: "Dedicated crop, decorations reduced",
  fit: "contain", fallback: "Section keeps its gradient/tint; art area stays empty", status: SVG,
});

export const ASSETS: GraphicAsset[] = [
  {
    id: "HOME-HERO-01", path: "/graphics/homepage/hero-main.webp", w: 1100, h: 1500, kind: "hero-botanical", actual: "generated editorial botanical photograph (1100×1500 WebP)",
    usage: "Hero photography (portrait, inside organic arch mask)", display: "≈ 400 × 540 on desktop",
    position: "Right of hero composition, top aligned", layer: "z-10 (above background blobs, below product + botanical overlay)",
    background: "Photograph, backed by offset champagne organic shape",
    desktop: "Arch/blob mask, 62% of composition height", tablet: "Mask scales proportionally", mobile: "Same mask, composition re-scaled to 100% width",
    fit: "cover", fallback: "Sage tinted organic frame", status: "generated-photo",
  },
  {
    id: "HOME-HERO-BG-01", path: "/graphics/homepage/hero-bg.svg", w: 2400, h: 1500, kind: "hero-bg", actual: "vector (viewBox 2400×1500)",
    usage: "Hero flowing contour-line background artwork", display: "Full hero (1440 × 720)", position: "Absolute, covers hero", layer: "z-0",
    background: "Transparent line art over sage→ivory gradient", desktop: "cover", tablet: "cover, cropped centre", mobile: "cover, cropped centre",
    fit: "cover", fallback: "Gradient only", status: SVG,
  },
  {
    id: "HOME-HERO-02", path: "/graphics/homepage/hero-botanical.svg", w: 900, h: 1100, kind: "hero-botanical", actual: "vector (viewBox 900×1100)",
    usage: "Hero botanical illustration extending outside the photo mask", display: "≈ 360 × 440 desktop · 150 × 200 mobile",
    position: "Left edge of the visual composition, overlapping photo", layer: "z-20 above photo, below product trio",
    background: "Transparent", desktop: "36% of composition width", tablet: "36%", mobile: "34% (≈ 150 × 183)",
    fit: "contain", fallback: "Composition remains with photo + products", status: SVG,
  },
  goal("HOME-SLEEP-01", "sleep-calm.svg", "Sleep & Calm tile", "Lavender → violet gradient"),
  goal("HOME-GUT-01", "gut-health.svg", "Gut Health tile", "Turmeric / amber gradient"),
  goal("HOME-ENERGY-01", "energy-vitality.svg", "Energy & Vitality tile", "Mint / citrus gradient"),
  goal("HOME-IMMUNITY-01", "immunity.svg", "Immunity tile", "Terracotta / gold gradient"),
  goal("HOME-HAIR-01", "hair-skin.svg", "Hair & Skin tile", "Rose / blush gradient"),
  goal("HOME-JOINT-01", "joint-mobility.svg", "Joint & Mobility tile", "Teal / deep-green gradient"),
  {
    id: "HOME-CAMPAIGN-01", path: "/graphics/campaigns/campaign-botanical.svg", w: 2400, h: 1400, kind: "campaign", actual: "vector (viewBox 2400×1400)",
    usage: "Featured campaign gold line-art botanical background", display: "Full section (1440 × 760)", position: "Absolute cover", layer: "z-0, above forest fill",
    background: "Transparent over deep forest green", desktop: "cover", tablet: "cover", mobile: "cover, cropped",
    fit: "cover", fallback: "Plain deep-green section", status: SVG,
  },
  {
    id: "HOME-CAMPAIGN-02", path: "/graphics/campaigns/campaign-photo.webp", w: 1600, h: 1200, kind: "campaign", actual: "generated editorial botanical photograph (1600×1200 WebP)",
    usage: "Campaign photography inside organic mask", display: "≈ 420 × 320", position: "Behind product stage, bottom-right", layer: "z-0 of stage",
    background: "Photograph", desktop: "Blob mask", tablet: "Blob mask", mobile: "Hidden under 640px for clarity",
    fit: "cover", fallback: "Botanical-green blob", status: "generated-photo",
  },
  ing("ING-ASHWAGANDHA-01", "ashwagandha.svg", "Ashwagandha", "Lavender #DFD8F4"),
  ing("ING-TURMERIC-01", "turmeric.svg", "Turmeric", "Gold tint #F4D98C"),
  ing("ING-MORINGA-01", "moringa.svg", "Moringa", "Mint #DCF0E1"),
  ing("ING-AMLA-01", "amla.svg", "Amla", "Champagne tint #EBD3A8"),
  ing("ING-BRAHMI-01", "brahmi.svg", "Brahmi", "Teal tint #CBE6E1"),
  ing("ING-TULSI-01", "tulsi.svg", "Tulsi", "Lilac tint #E7D6EE"),
  {
    id: "SCI-PLATE-01", path: "/graphics/science/botanical-science.svg", w: 1200, h: 1200, kind: "diagram", actual: "vector (viewBox 1200×1200)",
    usage: "Botanical science plate (leaf cross-section + molecular motifs)", display: "≈ 520 × 520", position: "Right of main science panel", layer: "z-10 over dark-green panel",
    background: "Transparent, light line art for dark panels", desktop: "520px square, slow rotation ring", tablet: "420px", mobile: "100% width, max 360px",
    fit: "contain", fallback: "Panel remains with text", status: SVG,
  },
  {
    id: "SCI-ANATOMY-01", path: "/graphics/science/ingredient-anatomy.svg", w: 1200, h: 900, kind: "diagram", actual: "vector (viewBox 1200×900)",
    usage: "Ingredient anatomy diagram (ashwagandha plant parts)", display: "≈ 560 × 420", position: "Left card under main panel", layer: "z-10 over mint organic panel",
    background: "Transparent, dark line art for light panels", desktop: "4:3", tablet: "4:3, full width", mobile: "4:3, full width",
    fit: "contain", fallback: "Panel keeps caption", status: SVG,
  },
  {
    id: "SCI-PROCESS-01", path: "/graphics/science/formulation-process.svg", w: 1400, h: 1000, kind: "diagram", actual: "vector (viewBox 1400×1000)",
    usage: "Formulation process illustration (illustrative overview)", display: "≈ 640 × 457", position: "Right card under main panel", layer: "z-10 over botanical-green panel",
    background: "Transparent, ivory line art for dark panels", desktop: "7:5", tablet: "7:5", mobile: "7:5, full width",
    fit: "contain", fallback: "Panel keeps caption", status: SVG,
  },
  {
    id: "BRAND-STORY-01", path: "/graphics/brand/brand-story.svg", w: 1600, h: 1200, kind: "brand", actual: "vector (viewBox 1600×1200)",
    usage: "Brand story botanical illustration overlay", display: "Full section", position: "Absolute, covers brand story section", layer: "z-10 above photo",
    background: "Transparent sage/mint line art", desktop: "cover", tablet: "cover", mobile: "cover, 60% opacity",
    fit: "cover", fallback: "Photograph only", status: SVG,
  },
  {
    id: "BRAND-STORY-02", path: "/graphics/brand/brand-story-photo.webp", w: 1600, h: 1200, kind: "brand", actual: "generated forest-toned botanical editorial photograph (1600×1200 WebP)",
    usage: "Brand story photography (background + masked insets)", display: "Full-bleed", position: "Behind brand story", layer: "z-0 with forest overlay",
    background: "Photograph with 80% forest gradient overlay", desktop: "parallax cover", tablet: "cover", mobile: "cover",
    fit: "cover", fallback: "Deep-green fill", status: "generated-photo",
  },
  jrn("JRN-01", "journal-calm.svg", "Journal cover — evening rituals"),
  jrn("JRN-02", "journal-gold.svg", "Journal cover — golden roots"),
  jrn("JRN-03", "journal-green.svg", "Journal cover — green leaf"),
  {
    id: "GLOBAL-SPRIG-A", path: "/graphics/global/sprig-a.svg", w: 800, h: 800, kind: "decor", actual: "vector (viewBox 800×800)",
    usage: "Decorative fern-like sprig (footer, page heroes, newsletter)", display: "≈ 250 × 300 (crop)", position: "Section corners", layer: "decor, aria-hidden",
    background: "Transparent", desktop: "250px", tablet: "200px", mobile: "150px",
    fit: "contain", fallback: "Nothing (decorative)", status: SVG,
  },
  {
    id: "GLOBAL-SPRIG-B", path: "/graphics/global/sprig-b.svg", w: 800, h: 800, kind: "decor", actual: "vector (viewBox 800×800)",
    usage: "Decorative olive-style branch (page heroes, newsletter)", display: "≈ 250 × 250", position: "Section corners", layer: "decor, aria-hidden",
    background: "Transparent", desktop: "250px", tablet: "200px", mobile: "150px",
    fit: "contain", fallback: "Nothing (decorative)", status: SVG,
  },
  {
    id: "GLOBAL-PATTERN-01", path: "/graphics/global/leaf-pattern.svg", w: 400, h: 400, kind: "decor", actual: "vector tile (400×400)",
    usage: "Repeating leaf line pattern (footer, page headers)", display: "Tiles at 400px", position: "Absolute background", layer: "z-0, 6–10% opacity",
    background: "Transparent", desktop: "repeat", tablet: "repeat", mobile: "repeat",
    fit: "cover", fallback: "Plain colour", status: SVG,
  },

  /* ──────── NATURE × SCIENCE — environment artwork (Dec 2026 evolution) ──────── */
  env("ENV-FOREST-01", "forest-env.svg",
    "Forest environment composition — layered canopy, trunks, light rays, roots and sprigs",
    900, 1100, "Full-bleed artwork (contains own sage→forest background)", "Portrait card ≈ 380×465"),
  env("ENV-OCEAN-01", "ocean-env.svg",
    "Ocean environment composition — surface waves, underwater light rays, kelp, sea minerals and bubbles",
    900, 1100, "Full-bleed artwork (contains own seafoam→deep-marine background)", "Portrait card ≈ 380×465"),
  env("ENV-EARTH-01", "earth-env.svg",
    "Earth environment composition — mineral dunes, geological strata, crystal formations and a surface sprig",
    900, 1100, "Full-bleed artwork (contains own cream→sandstone background)", "Portrait card ≈ 380×465"),
  env("ENV-SCIENCE-01", "science-env.svg",
    "Modern science environment composition — molecular rings, translucent spheres, laboratory glass and botanical hexagon",
    900, 1100, "Full-bleed artwork (contains own cream→lavender background)", "Portrait card ≈ 380×465"),
  env("ENV-BANNER-01", "env-editorial-banner.svg",
    "Four-environment editorial banner — flowing forest → ocean → earth → science panels",
    2400, 1200, "Full-bleed artwork (contains own four-panel background)", "Editorial strip ≈ 1320×660"),
  env("SHOP-HERO-FOREST-01", "shop-hero-forest.svg",
    "Forest-tinted page hero background (contours, translucent sprigs, floating leaves)",
    2400, 900, "Full-bleed artwork (sage→ivory gradient, transparent motifs)", "Page hero 1440×540"),
  env("SHOP-HERO-OCEAN-01", "shop-hero-ocean.svg",
    "Ocean-tinted page hero background (surface waves, soft light rays)",
    2400, 900, "Full-bleed artwork (seafoam→cream gradient, transparent motifs)", "Page hero 1440×540"),
  env("SHOP-HERO-EARTH-01", "shop-hero-earth.svg",
    "Earth-tinted page hero background (mineral strata bands, translucent crystals)",
    2400, 900, "Full-bleed artwork (sandstone→ivory gradient, transparent motifs)", "Page hero 1440×540"),
  env("SHOP-HERO-SCIENCE-01", "shop-hero-science.svg",
    "Science-tinted page hero background (molecules, translucent spheres, contour lines)",
    2400, 900, "Full-bleed artwork (cream→lavender gradient, transparent motifs)", "Page hero 1440×540"),
  {
    id: "SCI-MOLECULE-01", path: "/graphics/science/molecule-formulation.svg", w: 1200, h: 900, kind: "molecular", actual: "vector (viewBox 1200×900, rounded corners)",
    usage: "Molecular formulation diagram (compound ring + bonded chain, illustrative)", display: "≈ 560×420", position: "Science visualization panels",
    layer: "z-10 over light panels", background: "Full-bleed artwork (cream→lavender, rounded corners)",
    desktop: "4:3", tablet: "4:3, full width", mobile: "4:3, full width",
    fit: "contain", fallback: "Panel keeps caption", status: SVG,
  },
  {
    id: "SCI-MARINE-01", path: "/graphics/science/marine-science.svg", w: 1200, h: 900, kind: "molecular", actual: "vector (viewBox 1200×900)",
    usage: "Marine minerals & hydration illustration (droplet, mineral strata, bubbles — illustrative, no product claims)",
    display: "≈ 560×420", position: "Science visualization panels", layer: "z-10 over light panels",
    background: "Full-bleed artwork (seafoam→aqua, rounded corners)", desktop: "4:3", tablet: "4:3, full width", mobile: "4:3, full width",
    fit: "contain", fallback: "Panel keeps caption", status: SVG,
  },
  {
    id: "SCI-MINERAL-01", path: "/graphics/science/mineral-science.svg", w: 1200, h: 900, kind: "molecular", actual: "vector (viewBox 1200×900)",
    usage: "Mineral formations diagram (crystal lattice, hero crystal, strata — illustrative)",
    display: "≈ 560×420", position: "Science visualization panels", layer: "z-10 over light panels",
    background: "Full-bleed artwork (cream→sand, rounded corners)", desktop: "4:3", tablet: "4:3, full width", mobile: "4:3, full width",
    fit: "contain", fallback: "Panel keeps caption", status: SVG,
  },
  {
    id: "SCI-LAB-01", path: "/graphics/science/botanical-lab.svg", w: 1200, h: 900, kind: "molecular", actual: "vector (viewBox 1200×900)",
    usage: "From botanical extract to formulation (flask, dropper, beaker, mortar — illustrative)",
    display: "≈ 560×420", position: "Science visualization panels", layer: "z-10 over light panels",
    background: "Full-bleed artwork (cream→mint, rounded corners)", desktop: "4:3", tablet: "4:3, full width", mobile: "4:3, full width",
    fit: "contain", fallback: "Panel keeps caption", status: SVG,
  },
  jrn("JRN-04", "journal-ocean.svg", "Journal cover — marine minerals & hydration"),
  jrn("JRN-05", "journal-mineral.svg", "Journal cover — earth minerals"),
  jrn("JRN-06", "journal-science.svg", "Journal cover — formulation science"),
  goalArt("CAT-SKIN-BLOOM-01", "cat-skin-bloom.svg", "Skin Care tile — blush botanical flowers with marine-hydration droplets", "Blush / rose gradient"),
  goalArt("CAT-BEAUTY-LAVENDER-01", "cat-beauty-lavender.svg", "Beauty & Skin Care tile — elegant lavender botanicals", "Lavender → violet gradient"),
  goalArt("CAT-SKINCURE-FOREST-01", "cat-skincure-forest.svg", "Skin Cure tile — deep forest leaves", "Mint-green gradient"),
  goalArt("CAT-MUSCLE-EARTH-01", "cat-muscle-earth.svg", "Muscle Care tile — earth minerals with recovery botanical", "Mineral sand gradient"),
  goalArt("CAT-GENERAL-SCIENCE-01", "cat-general-science.svg", "General Health tile — mint science (molecule + leaf)", "Mint / citrus gradient"),
  goalArt("CAT-PAIN-SAND-01", "cat-pain-sand.svg", "Pain Relief tile — warm mineral sand with herbal sprigs", "Turmeric / amber gradient"),
  goalArt("CAT-BONE-LATTICE-01", "cat-bone-lattice.svg", "Bone Care tile — mineral crystal lattice", "Gold gradient"),
  goalArt("CAT-SEXUAL-LAVENDER-01", "cat-sexual-lavender.svg", "Sexual Health tile — muted lavender elegance", "Rose / blush gradient"),
];

const byId = new Map(ASSETS.map((a) => [a.id, a]));
export const getAsset = (id: string) => {
  const a = byId.get(id);
  if (!a) throw new Error(`Unknown graphic asset: ${id}`);
  return a;
};
