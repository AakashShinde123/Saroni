/**
 * Deterministic product image fallbacks (slug → shipped file).
 * Mirrors backend/src/seeders/sync-product-images.seed.js — used only when a
 * product has no ProductImage row yet (fresh DB / API down). Never guess:
 * a product without a dedicated file shows the branded placeholder pack.
 */
const PRODUCT_IMAGE_FALLBACKS: Record<string, string> = {
  'calmcream': '/products/calm-cream.png',
  'calm-cream': '/products/calm-cream.png',
  'calm-cream-resq': '/products/calm-cream-resq.png',
  'cc-99': '/products/calm-cream-resq.png',
  'cute-n-comely': '/products/cute-n-comely.png',
  'magicream': '/products/magicream.png',
  'muscle-flex-gel': '/products/muscle-flex-gel.png',
  'electriq-gel-men': '/products/electriq-gel-for-men-with-gold.png',
  'electriq-gel-women': '/products/electriq-gel-for-women-with-gold.png',
  'electriq-gel-for-men-with-gold': '/products/electriq-gel-for-men-with-gold.png',
  'electriq-gel-for-women-with-gold': '/products/electriq-gel-for-women-with-gold.png',
  'supportt-bones': '/products/supportt-bones-powder.png',
  'supportt-bones-powder': '/products/supportt-bones-powder.png',
};

export function getProductImageFallback(slug: string): string | undefined {
  const exactMatch = PRODUCT_IMAGE_FALLBACKS[slug];
  if (exactMatch) return exactMatch;
  const base = Object.keys(PRODUCT_IMAGE_FALLBACKS).find((s) => slug.startsWith(`${s}-`));
  return base ? PRODUCT_IMAGE_FALLBACKS[base] : undefined;
}

/**
 * Presentation derivation shared by every card path: transparent cutout
 * packshots (.png/.webp) render object-contain on decorative stages; JPEG
 * sources are editorial scenes rendered object-cover (never faked
 * transparency). Admin imagePresentation overrides win (Phase 5).
 */
export function derivePresentation(url?: string | null): {
  isEditorialScene: boolean;
  stageOverride?: Record<string, never>;
} {
  const lower = (url ?? '').toLowerCase();
  const isEditorialScene = lower.endsWith('.jpg') || lower.endsWith('.jpeg');
  return { isEditorialScene };
}
