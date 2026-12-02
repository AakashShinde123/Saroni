/**
 * Deterministic product image fallbacks (slug → shipped file).
 * Mirrors backend/src/seeders/sync-product-images.seed.js — used only when a
 * product has no ProductImage row yet (fresh DB / API down). Never guess:
 * a product without a dedicated file shows the branded placeholder pack.
 */
const PRODUCT_IMAGE_FALLBACKS: Record<string, string> = {
  'calmcream': '/products/calm-cream.jpg',
  'calm-cream': '/products/calm-cream.jpg',
  'calm-cream-resq': '/products/calm-cream-resq.jpg',
  'cc-99': '/products/calm-cream-resq.jpg',
  'cute-n-comely': '/products/cute-n-comely.jpg',
  'magicream': '/products/magicream.jpg',
  'muscle-flex-gel': '/products/muscle-flex-gel.jpg',
  'electriq-gel-men': '/products/electriq-gel-for-men-with-gold.jpg',
  'electriq-gel-women': '/products/electriq-gel-for-women-with-gold.jpg',
  'electriq-gel-for-men-with-gold': '/products/electriq-gel-for-men-with-gold.jpg',
  'electriq-gel-for-women-with-gold': '/products/electriq-gel-for-women-with-gold.jpg',
  'supportt-bones': '/products/supportt-bones-powder.jpg',
  'supportt-bones-powder': '/products/supportt-bones-powder.jpg',
};

export function getProductImageFallback(slug: string): string | undefined {
  const exactMatch = PRODUCT_IMAGE_FALLBACKS[slug];
  if (exactMatch) return exactMatch;
  const base = Object.keys(PRODUCT_IMAGE_FALLBACKS).find((s) => slug.startsWith(`${s}-`));
  return base ? PRODUCT_IMAGE_FALLBACKS[base] : undefined;
}
