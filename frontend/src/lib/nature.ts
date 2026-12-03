/**
 * SARONI — Nature × Science environment layer.
 *
 * Defines the four natural environments (Forest · Ocean · Earth-minerals ·
 * Science) that complement — never replace — the approved botanical identity,
 * and groups the ingredient index by ORIGIN.
 *
 * Honesty rules (unchanged from the catalogue):
 * - Colour directions are VISUAL ONLY, never product claims.
 * - Ingredient→product associations listed here were extracted from the real
 *   EBNL product seed data (`backend/src/seeders/ebnl-products.seed.js`);
 *   they reflect the actual `ingredients` strings on those products.
 * - No marine ingredient entries are fabricated: the current range contains
 *   none, so the ocean environment stays visual/educational until a real
 *   marine-derived ingredient exists in the catalogue.
 * - Mineral/active entries quote the manufacturer's own product copy.
 */

export type NatureEnvironment = "forest" | "ocean" | "earth" | "science";

export interface EnvironmentDef {
  id: NatureEnvironment;
  label: string;
  tagline: string;
  description: string;
  /** registry asset id of the environment composition */
  assetId: string;
  /** page-hero background asset for listing pages */
  heroAssetId: string;
  /** token colours (visual direction only) */
  deep: string;
  accent: string;
  tint: string;
  ink: string;
}

export const ENVIRONMENTS: Record<NatureEnvironment, EnvironmentDef> = {
  forest: {
    id: "forest",
    label: "Forest",
    tagline: "Botanical intelligence",
    description:
      "Layered canopies, roots and leaves — the botanical ecosystems behind the Ayurvedic ingredients Saroni is built on.",
    assetId: "ENV-FOREST-01",
    heroAssetId: "SHOP-HERO-FOREST-01",
    deep: "#0F3527",
    accent: "#2E7D5B",
    tint: "#DCE9DA",
    ink: "#FAF6EB",
  },
  ocean: {
    id: "ocean",
    label: "Ocean",
    tagline: "Marine science & hydration",
    description:
      "Water, light and sea minerals — the ocean shapes how Saroni thinks about hydration, bathing and everyday rituals.",
    assetId: "ENV-OCEAN-01",
    heroAssetId: "SHOP-HERO-OCEAN-01",
    deep: "#0E3E50",
    accent: "#267F9B",
    tint: "#DFF2EF",
    ink: "#FAF6EB",
  },
  earth: {
    id: "earth",
    label: "Earth",
    tagline: "Natural minerals",
    description:
      "Stone, salt and crystal — the earth-derived materials, from mineral-rich powders to purified geological ingredients.",
    assetId: "ENV-EARTH-01",
    heroAssetId: "SHOP-HERO-EARTH-01",
    deep: "#4E3610",
    accent: "#A8A49A",
    tint: "#F2E7D5",
    ink: "#FAF6EB",
  },
  science: {
    id: "science",
    label: "Science",
    tagline: "Formulation intelligence",
    description:
      "Molecules, glassware and pharmacopoeial precision — the modern science that turns raw nature into dependable formulations.",
    assetId: "ENV-SCIENCE-01",
    heroAssetId: "SHOP-HERO-SCIENCE-01",
    deep: "#2E2A55",
    accent: "#6A58C4",
    tint: "#DFD8F4",
    ink: "#FAF6EB",
  },
};

export const ENVIRONMENT_ORDER: NatureEnvironment[] = ["forest", "ocean", "earth", "science"];

/* ---------------------------- ingredient origins --------------------------- */

export type IngredientOrigin = NatureEnvironment;

export interface IngredientOriginEntry {
  slug: string;
  name: string;
  /** short latin/descriptor line — for minerals this is the material identity */
  latin: string;
  origin: IngredientOrigin;
  /** originGroup shown in the UI: botanical | marine | mineral | active */
  originGroup: "botanical" | "marine" | "mineral" | "active";
  partUsed: string;
  description: string;
  /** traditional usage note (botanicals only, from the catalogue) */
  tradition?: string;
  /** registry asset id for the illustration (falls back to environment art) */
  assetId: string;
  tint: string;
  deep: string;
  /** REAL product associations — names straight from the EBNL seed data */
  products: string[];
}

const p = (...names: string[]) => names;

/**
 * Botanical entries reuse the six catalogued botanicals (`INGREDIENTS` in
 * catalog.ts) and attach their real product associations.
 */
export const BOTANICAL_PRODUCTS: Record<string, string[]> = {
  ashwagandha: p("Muscle Flex Capsules (with gold)", "Tire-Not Capsules", "Gud-Helth Capsules", "Supportt-Joint Powder", "ElectriQ Capsules for Men (with gold)", "ElectriQ Gel for Men (with gold)", "Sepecer Capsules", "Frejomus Capsules"),
  turmeric: p("Muscle Flex Capsules (with gold)", "Gud-Hart Capsules", "Dermat Capsules", "Releef Gel", "Perfect Skin Cream", "Perfect Skin Syrup", "Acnea Gel", "Fungi-Rid Capsules", "Urtika Lotion", "1st Aid Lotion", "Diabeteze Capsules", "Glide Shaving Cream", "PsoriBalm", "Supportt-Joint Powder", "Frejomus Capsules", "ElectriQ Gel for Women (with gold)"),
  moringa: p("Sepecer Capsules"),
  amla: p("Tire-Not Capsules", "Gud-Helth Capsules", "Releef Capsules", "Perfect Skin Syrup", "BanDruff Cream", "CC-99 Cough Syrup"),
  brahmi: p("Gud-Hart Capsules", "Gud-Helth Capsules", "BanDruff Cream", "Topical Treat Cream"),
  tulsi: p("Muscle Flex Capsules (with gold)", "Tire-Not Capsules", "BanDruff Cream", "Glide Shaving Cream", "CC-99 Cough Syrup"),
};

/**
 * Mineral / active entries — quoted from the manufacturer's own product data
 * (BioSulf Powder, MSM Powder in the EBNL catalogue).
 */
export const NATURE_INGREDIENTS: IngredientOriginEntry[] = [
  {
    slug: "gandhak-rasayan",
    name: "Gandhak Rasayan",
    latin: "Purified sulphur preparation",
    origin: "earth",
    originGroup: "active",
    partUsed: "Pharmacopoeial preparation",
    description:
      "A classical ayurvedic preparation of purified sulphur, listed on Saroni product labels as “Gandhak Rasayan (Pharmacopoeial)”. Shown here exactly as named on the pack.",
    assetId: "SCI-MINERAL-01",
    tint: "#F2E7D5",
    deep: "#4E3610",
    products: p("Dermat Ointment", "BioSulf Powder", "Perfect Skin Cream", "Acnea Gel", "Fungi-Rid Capsules", "Fungi-Rid Cream", "Urtika Lotion", "1st Aid Lotion", "BanDruff Cream", "Topical Treat Cream", "Glide Shaving Cream", "Supportt-Joint Powder", "Supportt-Bones Powder"),
  },
  {
    slug: "kala-namak",
    name: "Kala Namak",
    latin: "Rock salt",
    origin: "earth",
    originGroup: "mineral",
    partUsed: "Mineral — powder",
    description:
      "Rock salt, listed on the label of BioSulf Powder as “Kala Namak powder (rock salt)” alongside flavours and excipients.",
    assetId: "SCI-MINERAL-01",
    tint: "#E8DCC3",
    deep: "#4E3610",
    products: p("BioSulf Powder"),
  },
  {
    slug: "msm",
    name: "MSM",
    latin: "Methylsulfonylmethane",
    origin: "earth",
    originGroup: "mineral",
    partUsed: "Mineral — powder",
    description:
      "In the manufacturer's own words: “An essential naturally occurring life supporting mineral originating in subsea volcanoes, extracted & synthesized from vegetable origin.” Listed here because MSM Powder is part of the range.",
    assetId: "SCI-MINERAL-01",
    tint: "#F2E7D5",
    deep: "#4E3610",
    products: p("MSM Powder"),
  },
];

/** Ocean has no real ingredients yet — the section renders an honest empty state. */
export const MARINE_NOTE =
  "The current Saroni range contains no marine-derived ingredients. The ocean still shapes our visual world — hydration rituals, bath-time routines and the water in every formulation — and this shelf is reserved for the day a genuine marine ingredient joins the line.";

export const ORIGIN_GROUPS: { id: IngredientOriginEntry["originGroup"]; label: string; environment: NatureEnvironment; intro: string }[] = [
  {
    id: "botanical",
    label: "Botanical",
    environment: "forest",
    intro: "Plant-derived ingredients — leaf, fruit, root, rhizome — drawn from the Ayurvedic tradition.",
  },
  {
    id: "mineral",
    label: "Mineral",
    environment: "earth",
    intro: "Earth-derived materials — rock salt, purified geological minerals and their preparations.",
  },
  {
    id: "active",
    label: "Formulated actives",
    environment: "science",
    intro: "Pharmacopoeial and scientifically prepared actives, named exactly as they appear on the label.",
  },
  {
    id: "marine",
    label: "Marine",
    environment: "ocean",
    intro: "Sea-derived ingredients — none in the current range; the ocean informs our hydration visuals.",
  },
];

/* --------------------- product-page ingredient origins --------------------- */

/**
 * Keyword → origin classification for the ingredient strings printed on real
 * product pages. Keeps the PDP honest: it only tags what the label text
 * actually says, never invents benefits.
 */
export const ORIGIN_RULES: { pattern: RegExp; origin: IngredientOrigin; label: string }[] = [
  { pattern: /gandhak|sulphur|sulfur/i, origin: "earth", label: "Mineral — Gandhak (purified sulphur)" },
  { pattern: /rock salt|kala namak|saindhava/i, origin: "earth", label: "Mineral — rock salt" },
  { pattern: /msm|methylsulfonylmethane/i, origin: "earth", label: "Mineral — MSM" },
  { pattern: /pharmacopoeial|excipient/i, origin: "science", label: "Pharmacopoeial / excipient" },
  { pattern: /ashwagandha|withania/i, origin: "forest", label: "Botanical — root" },
  { pattern: /turmeric|curcuma|haldi/i, origin: "forest", label: "Botanical — rhizome" },
  { pattern: /tulsi|ocimum/i, origin: "forest", label: "Botanical — leaf" },
  { pattern: /brahmi|bacopa|cetella|centella/i, origin: "forest", label: "Botanical — herb" },
  { pattern: /amla|anwla|emblica/i, origin: "forest", label: "Botanical — fruit" },
  { pattern: /neem|azadirach/i, origin: "forest", label: "Botanical — bark/leaf" },
  { pattern: /moringa/i, origin: "forest", label: "Botanical — leaf" },
  { pattern: /boswellia|sallaki|shallaki/i, origin: "forest", label: "Botanical — exudate" },
  { pattern: /calendula|chamomile|matricaria/i, origin: "forest", label: "Botanical — flower" },
];

export const DEFAULT_ORIGIN: { origin: IngredientOrigin; label: string } = {
  origin: "forest",
  label: "Botanical",
};

export const originForIngredientText = (text: string) => {
  for (const rule of ORIGIN_RULES) {
    if (rule.pattern.test(text)) return { origin: rule.origin, label: rule.label };
  }
  return DEFAULT_ORIGIN;
};
