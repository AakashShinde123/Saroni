/**
 * SARONI — Saroni Design System catalogue helpers.
 *
 * Colour directions are VISUAL ONLY — they do not imply product claims.
 * Product data always comes from the real backend API (see src/lib/api.ts);
 * nothing in this file fabricates products, prices or ingredients.
 */

/* ---------------------------------- types --------------------------------- */

export interface StoreProductImage {
  url: string;
  alt?: string;
}

/** Normalised product shape used by all Saroni storefront components. */
export interface StoreProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  mrp?: number;
  compareAtPrice?: number;
  shortDescription?: string;
  category?: { name: string; slug: string } | null;
  categorySlug?: string;
  categoryName?: string;
  images?: StoreProductImage[];
  imageUrl: string | null;
  /** Per-product presentation overrides (Admin-controlled, Phase 5) */
  presentation?: {
    isEditorialScene?: boolean;
    aspectRatio?: string;
    stageOverride?: Partial<import('@/lib/design-defaults').CardStageConfig>;
  } | null;
  stockQuantity?: number;
  stock?: number;
  isFeatured?: boolean;
  hasGold?: boolean;
  averageRating?: number;
  reviewCount?: number;
  /** badge derived from real API flags only (never invented) */
  badge: string | null;
  /** cosmetic fields for the placeholder packshot label */
  form: string;
  size: string;
  tagline: string;
  weight?: string | number | null;
  weightUnit?: string | null;
}

/* ----------------------- API product → StoreProduct ----------------------- */

import { getProductImageFallback } from "@/lib/product-images";

type RawProduct = Record<string, unknown>;

const num = (v: unknown): number | undefined =>
  v === null || v === undefined ? undefined : Number(v);

const str = (v: unknown): string | undefined =>
  typeof v === "string" ? v : undefined;

export function adaptProduct(raw: RawProduct): StoreProduct {
  const category = (raw.category as { name?: string; slug?: string } | null | undefined) ?? null;
  const images = Array.isArray(raw.images) ? (raw.images as StoreProductImage[]) : [];
  const weight = raw.weight === null || raw.weight === undefined ? undefined : String(raw.weight);
  const weightUnit = str(raw.weightUnit);
  const name = String(raw.name ?? "Saroni product");
  const slug = String(raw.slug ?? "");
  // Prefer the first image (API orders primary first), then the deterministic
  // shipped fallback for this slug (never another product's photo).
  const imageUrl = images[0]?.url ?? getProductImageFallback(slug) ?? null;
  // Admin-controlled presentation (imagePresentation JSON on the Product row).
  // Heuristic fallback: PNG/WebP sources are transparent packshots (contain);
  // JPG sources are editorial scenes (cover) unless the admin overrides.
  const pres = (raw.imagePresentation ?? null) as
    | { isEditorialScene?: boolean; stageOverride?: Record<string, unknown> }
    | null;
  const lowerUrl = imageUrl?.toLowerCase() ?? '';
  const isEditorialScene = pres?.isEditorialScene
    ?? (lowerUrl.endsWith('.jpg') || lowerUrl.endsWith('.jpeg'));
  const stageOverride = (pres?.stageOverride ?? undefined) as
    | Partial<import('@/lib/design-defaults').CardStageConfig>
    | undefined;
  const presentation = pres || stageOverride || isEditorialScene !== undefined
    ? { isEditorialScene, stageOverride }
    : null;
  return {
    presentation,
    id: String(raw.id ?? ""),
    name,
    slug,
    price: num(raw.price) ?? 0,
    mrp: num(raw.mrp),
    compareAtPrice: num(raw.compareAtPrice),
    shortDescription: str(raw.shortDescription),
    category: category ? { name: String(category.name ?? ""), slug: String(category.slug ?? "") } : null,
    categorySlug: category?.slug,
    categoryName: category?.name,
    images: imageUrl && images.length === 0 ? [{ url: imageUrl }] : images,
    imageUrl,
    stockQuantity: num(raw.stockQuantity),
    stock: num(raw.stock),
    isFeatured: Boolean(raw.isFeatured),
    hasGold: Boolean(raw.hasGold),
    averageRating: num(raw.averageRating),
    reviewCount: num(raw.reviewCount),
    badge: raw.isFeatured ? "Featured" : null,
    form: category?.name ?? "Saroni",
    size: weight ? `${weight}${weightUnit ?? ""}` : "",
    tagline: str(raw.shortDescription) ?? "",
    weight,
    weightUnit,
  };
}

export function adaptProducts(raw: RawProduct[] | undefined | null): StoreProduct[] {
  return (raw ?? []).map(adaptProduct);
}

/* --------------------------- category visual map --------------------------- */

export type Goal = {
  slug: string;
  name: string;
  short: string;
  blurb: string;
  /** asset registry id for the tile illustration (see src/lib/graphics.ts) */
  assetId: string;
  bg: string;
  bg2: string;
  deep: string;
  accent: string;
  ink: string;
  /** which organic tile shape variant (0–5) */
  shape: number;
  /** which natural environment this collection belongs to visually
   *  (forest | ocean | earth | science) — drives heroes and accents */
  environment: "forest" | "ocean" | "earth" | "science";
};

const NEUTRAL_GOAL: Goal = {
  slug: "saroni",
  name: "Saroni",
  short: "Everyday rituals",
  blurb: "Everyday botanical rituals from Saroni.",
  assetId: "HOME-ENERGY-01",
  bg: "#CFE8C4",
  bg2: "#8CC46B",
  deep: "#0F3527",
  accent: "#1D5C42",
  ink: "#0F3527",
  shape: 0,
  environment: "forest",
};

/**
 * Maps REAL backend category slugs (seeded by ebnl-products.seed.js) to the
 * Saroni tile visuals. Category names/slugs are data; the palette/art pairing
 * below is pure design direction.
 */
export const GOAL_FOR: Record<string, Goal> = {
  "skin-care": {
    slug: "skin-care",
    name: "Skin Care",
    short: "Daily skin rituals",
    blurb: "Creams, lotions and gels for everyday skin routines.",
    assetId: "CAT-SKIN-BLOOM-01",
    bg: "#F2CFD1",
    bg2: "#DE8F9A",
    deep: "#6B2A3E",
    accent: "#C4577A",
    ink: "#55202F",
    shape: 4,
    environment: "ocean",
  },
  "beauty-skin-care": {
    slug: "beauty-skin-care",
    name: "Beauty & Skin Care",
    short: "Beauty rituals",
    blurb: "Botanical beauty essentials for your daily routine.",
    assetId: "CAT-BEAUTY-LAVENDER-01",
    bg: "#DFD8F4",
    bg2: "#8E80D0",
    deep: "#1F1B4D",
    accent: "#6A58C4",
    ink: "#2A2358",
    shape: 0,
    environment: "science",
  },
  "skin-cure": {
    slug: "skin-cure",
    name: "Skin Cure",
    short: "Targeted skin care",
    blurb: "Focused topical formulations from the Saroni range.",
    assetId: "CAT-SKINCURE-FOREST-01",
    bg: "#DCF0E1",
    bg2: "#8CC46B",
    deep: "#0F3527",
    accent: "#1D5C42",
    ink: "#0F3527",
    shape: 2,
    environment: "forest",
  },
  "muscle-care": {
    slug: "muscle-care",
    name: "Muscle Care",
    short: "Movement rituals",
    blurb: "Gels, capsules and balms for active lifestyles.",
    assetId: "CAT-MUSCLE-EARTH-01",
    bg: "#E8DCC3",
    bg2: "#B99B6B",
    deep: "#4E3610",
    accent: "#B9902F",
    ink: "#3E2B0C",
    shape: 5,
    environment: "earth",
  },
  "general-health": {
    slug: "general-health",
    name: "General Health",
    short: "Everyday wellbeing",
    blurb: "Daily capsules and powders for balanced routines.",
    assetId: "CAT-GENERAL-SCIENCE-01",
    bg: "#CFE8C4",
    bg2: "#6FA354",
    deep: "#0F3527",
    accent: "#4F9A3A",
    ink: "#0F3527",
    shape: 1,
    environment: "forest",
  },
  "pain-relief": {
    slug: "pain-relief",
    name: "Pain Relief",
    short: "Comfort rituals",
    blurb: "Topical gels and balms for everyday comfort.",
    assetId: "CAT-PAIN-SAND-01",
    bg: "#F0B08C",
    bg2: "#C4693F",
    deep: "#5C2410",
    accent: "#D98E2B",
    ink: "#4A1C0A",
    shape: 3,
    environment: "earth",
  },
  "bone-care": {
    slug: "bone-care",
    name: "Bone Care",
    short: "Foundation rituals",
    blurb: "Mineral-rich powders and capsules for daily support.",
    assetId: "CAT-BONE-LATTICE-01",
    bg: "#EAD9B0",
    bg2: "#C0A25C",
    deep: "#4E3610",
    accent: "#B9902F",
    ink: "#3E2B0C",
    shape: 2,
    environment: "earth",
  },
  "sexual-health": {
    slug: "sexual-health",
    name: "Sexual Health",
    short: "Vitality rituals",
    blurb: "Traditional botanical capsules for adult wellness.",
    assetId: "CAT-SEXUAL-LAVENDER-01",
    bg: "#ECC9C4",
    bg2: "#C4808A",
    deep: "#5C2433",
    accent: "#B65A6B",
    ink: "#4A1C2A",
    shape: 3,
    environment: "science",
  },
};

const TILE_SHAPES = [0, 1, 2, 3, 4, 5];

/** Stable visual for any category slug (falls back to a rotating palette). */
export function goalForSlug(slug?: string | null, index = 0): Goal {
  if (slug && GOAL_FOR[slug]) return GOAL_FOR[slug];
  const shape = TILE_SHAPES[index % TILE_SHAPES.length];
  return { ...NEUTRAL_GOAL, shape };
}

/** Visual for a product's category (used by cards & packshots). */
export function goalForProduct(p: Pick<StoreProduct, "category" | "categorySlug">, index = 0): Goal {
  return goalForSlug(p.categorySlug ?? p.category?.slug, index);
}

/* ------------------------------ ingredients ------------------------------ */

export type Ingredient = {
  slug: string;
  name: string;
  latin: string;
  assetId: string;
  family: string;
  partUsed: string;
  description: string;
  tradition: string;
  tint: string;
  deep: string;
};

/**
 * Decorative botanical field-guide. Descriptions are plain botanical
 * information — no product or health claims.
 */
export const INGREDIENTS: Ingredient[] = [
  {
    slug: "ashwagandha",
    name: "Ashwagandha",
    latin: "Withania somnifera",
    assetId: "ING-ASHWAGANDHA-01",
    family: "Solanaceae",
    partUsed: "Root",
    description: "A hardy shrub whose root is one of the best-known botanicals in Ayurvedic tradition.",
    tradition: "Traditionally taken as a daily root powder or extract.",
    tint: "#DFD8F4",
    deep: "#2B2760",
  },
  {
    slug: "turmeric",
    name: "Turmeric",
    latin: "Curcuma longa",
    assetId: "ING-TURMERIC-01",
    family: "Zingiberaceae",
    partUsed: "Rhizome",
    description: "A golden rhizome from the ginger family, used for centuries in Indian kitchens and traditional practice.",
    tradition: "Traditionally used fresh, dried or ground into powder.",
    tint: "#F4D98C",
    deep: "#6B4308",
  },
  {
    slug: "moringa",
    name: "Moringa",
    latin: "Moringa oleifera",
    assetId: "ING-MORINGA-01",
    family: "Moringaceae",
    partUsed: "Leaf",
    description: "A fast-growing tree known as the drumstick tree, valued for its nutrient-rich leaves.",
    tradition: "Leaves are traditionally dried and milled into a fine green powder.",
    tint: "#DCF0E1",
    deep: "#0F3527",
  },
  {
    slug: "amla",
    name: "Amla",
    latin: "Phyllanthus emblica",
    assetId: "ING-AMLA-01",
    family: "Phyllanthaceae",
    partUsed: "Fruit",
    description: "The Indian gooseberry — a tart, jewel-like fruit central to Ayurvedic formulations.",
    tradition: "Traditionally enjoyed fresh, dried or as a powder.",
    tint: "#EBD3A8",
    deep: "#4B5B14",
  },
  {
    slug: "brahmi",
    name: "Brahmi",
    latin: "Bacopa monnieri",
    assetId: "ING-BRAHMI-01",
    family: "Plantaginaceae",
    partUsed: "Whole herb",
    description: "A creeping, water-loving herb with small succulent leaves, long used in Ayurvedic tradition.",
    tradition: "Traditionally used as a dried herb or extract.",
    tint: "#CBE6E1",
    deep: "#0F4A42",
  },
  {
    slug: "tulsi",
    name: "Tulsi",
    latin: "Ocimum tenuiflorum",
    assetId: "ING-TULSI-01",
    family: "Lamiaceae",
    partUsed: "Leaf",
    description: "Holy basil — an aromatic sacred herb grown in homes and temple gardens across India.",
    tradition: "Leaves are traditionally steeped as an infusion.",
    tint: "#E7D6EE",
    deep: "#3C2A5C",
  },
];

export const ingredientBySlug = (slug: string) => INGREDIENTS.find((i) => i.slug === slug);

/* -------------------------------- disclaimer ------------------------------ */

export const DISCLAIMER =
  "These statements have not been evaluated by any regulatory authority. Saroni products are not intended to diagnose, treat, cure or prevent any disease. Consult a qualified healthcare professional before use, especially if pregnant, nursing or taking medication. Always read the label and follow the directions for use.";
