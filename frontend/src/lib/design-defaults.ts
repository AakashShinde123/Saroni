/**
 * SARONI DESIGN SYSTEM — client-side defaults & types
 * Mirrors backend/src/data/design-defaults.js (server validates against it).
 */

export type CardPreset = 'organic-circle' | 'organic-blob' | 'arch' | 'soft-square' | 'transparent';
export type CardShadow = 'none' | 'soft' | 'lifted';
export type BadgePosition = 'top-left' | 'top-right';
export type WishlistPosition = 'top-left' | 'top-right';
export type DiscountBadgeStyle = 'gold' | 'green' | 'pink';
export type HoverEffect = 'lift' | 'zoom' | 'none';

/** Two-layer product image stage configuration (all admin-controllable). */
export interface CardStageConfig {
  /** decorative background layer */
  preset: CardPreset;
  backgroundColor: string;
  backgroundColor2: string;
  backgroundGradient: boolean;
  backgroundOpacity: number;
  backgroundSize: number;
  backgroundPositionX: number;
  backgroundPositionY: number;
  /** transparent packshot layer */
  imageScale: number;
  imagePositionX: number;
  imagePositionY: number;
  imageMaxWidth: number;
  imageMaxHeight: number;
  imagePadding: number;
  imageShadow: boolean;
  /** card surface + chrome */
  cardBackground: string;
  cardRadius: number;
  cardShadow: CardShadow;
  badgePosition: BadgePosition;
  wishlistPosition: WishlistPosition;
  priceColor: string;
  discountBadgeStyle: DiscountBadgeStyle;
  hoverEffect: HoverEffect;
}

/**
 * Reference-look default (final palette, 2026-12-02):
 * lavender→lilac organic BLOB behind the packshot on a TRANSPARENT card surface.
 * Never a white square: the stage container adds no fill of its own; the
 * decorative blob supplies the colour and the product floats with a natural shadow.
 */
export const CARD_DEFAULT: CardStageConfig = {
  preset: 'organic-blob',
  backgroundColor: '#DCD3EE',
  backgroundColor2: '#F0EAF7',
  backgroundGradient: true,
  backgroundOpacity: 0.95,
  backgroundSize: 82,
  backgroundPositionX: 50,
  backgroundPositionY: 50,
  imageScale: 0.94,
  imagePositionX: 50,
  imagePositionY: 52,
  imageMaxWidth: 84,
  imageMaxHeight: 84,
  imagePadding: 6,
  imageShadow: true,
  cardBackground: 'transparent',
  cardRadius: 28,
  cardShadow: 'none',
  badgePosition: 'top-left',
  wishlistPosition: 'top-right',
  priceColor: '#153D32',
  discountBadgeStyle: 'gold',
  hoverEffect: 'lift',
};

/** Extra named presets offered in the Product Card Designer. */
/** Named presets from the FINAL approved palette (safe, non-white treatments). */
export const CARD_PRESETS: { id: string; label: string; patch: Partial<CardStageConfig> }[] = [
  { id: 'lavender-blob', label: 'Lavender Blob (Default)', patch: { preset: 'organic-blob', backgroundColor: '#DCD3EE', backgroundColor2: '#F0EAF7', backgroundGradient: true, backgroundOpacity: 0.95 } },
  { id: 'sage-circle', label: 'Sage Circle', patch: { preset: 'organic-circle', backgroundColor: '#B9D1BD', backgroundColor2: '#E4EFE7', backgroundGradient: true, backgroundOpacity: 0.95 } },
  { id: 'navy-arch', label: 'Navy Arch (Science)', patch: { preset: 'arch', backgroundColor: '#24405F', backgroundColor2: '#172B49', backgroundGradient: true, backgroundOpacity: 0.96 } },
  { id: 'blush-soft', label: 'Blush Soft (Skincare)', patch: { preset: 'organic-circle', backgroundColor: '#F0DCE2', backgroundColor2: '#F7F3E9', backgroundGradient: true, backgroundOpacity: 0.95 } },
  { id: 'ocean-blob', label: 'Ocean Blob (Marine)', patch: { preset: 'organic-blob', backgroundColor: '#285C82', backgroundColor2: '#6E9AB8', backgroundGradient: true, backgroundOpacity: 0.96 } },
  { id: 'mineral-soft', label: 'Mineral Sand', patch: { preset: 'soft-square', backgroundColor: '#D8C8AA', backgroundColor2: '#F7F3E9', backgroundGradient: true, backgroundOpacity: 0.95 } },
  { id: 'transparent', label: 'No Background (Transparent)', patch: { preset: 'transparent', cardBackground: 'transparent', imageShadow: true } },
];

export type ThemeColors = Record<
  'forest' | 'forestLight' | 'forestDark' | 'forestPale' | 'botanical' | 'ivory' | 'mint' | 'sage' |
  'champagne' | 'goldLight' | 'goldDark' | 'turmeric' | 'rose' | 'terracotta' | 'teal' | 'lavender' |
  'charcoal' | 'bark',
  string
>;

export interface SectionStyle {
  overlayOpacity: number;
  backgroundTint: string | null;
  imageScale: number;
  imagePositionY: number;
  fit: 'cover' | 'contain';
}

/** camelCase theme key → CSS variable name (see globals.css :root) */
export const THEME_VAR: Record<string, string> = {
  forest: '--saroni-forest',
  forestLight: '--saroni-forest-light',
  forestDark: '--saroni-forest-dark',
  forestPale: '--saroni-forest-pale',
  botanical: '--saroni-botanical',
  ivory: '--saroni-ivory',
  mint: '--saroni-mint',
  sage: '--saroni-sage',
  champagne: '--saroni-champagne',
  goldLight: '--saroni-gold-light',
  goldDark: '--saroni-gold-dark',
  turmeric: '--saroni-turmeric',
  rose: '--saroni-rose',
  terracotta: '--saroni-terracotta',
  teal: '--saroni-teal',
  lavender: '--saroni-lavender',
  charcoal: '--saroni-charcoal',
  bark: '--saroni-bark',
  navy: '--saroni-navy',
  navyLight: '--saroni-navy-light',
  navyDark: '--saroni-navy-dark',
  navyPale: '--saroni-navy-pale',
  violet: '--saroni-violet',
  violetLight: '--saroni-violet-light',
  violetDark: '--saroni-violet-dark',
  lilac: '--saroni-lilac',
  mineral: '--saroni-mineral',
  blush: '--saroni-blush',
  ocean: '--saroni-ocean',
  cream: '--saroni-cream',
};

/** hex → "R G B" channels for the CSS variables */
export function hexToRgbChannels(hex: string): string {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (h.length === 8) h = h.slice(0, 6);
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return '15 53 39';
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

export function mergeCardConfig(base: CardStageConfig, patch?: Partial<CardStageConfig> | null): CardStageConfig {
  if (!patch) return base;
  return { ...base, ...patch };
}
