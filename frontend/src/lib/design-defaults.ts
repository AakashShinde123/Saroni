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

/** Reference-look default: soft blush-pink organic circle behind the packshot. */
export const CARD_DEFAULT: CardStageConfig = {
  preset: 'organic-circle',
  backgroundColor: '#F2CFD1',
  backgroundColor2: '#F8E4E2',
  backgroundGradient: false,
  backgroundOpacity: 0.9,
  backgroundSize: 74,
  backgroundPositionX: 50,
  backgroundPositionY: 50,
  imageScale: 0.94,
  imagePositionX: 50,
  imagePositionY: 52,
  imageMaxWidth: 84,
  imageMaxHeight: 84,
  imagePadding: 6,
  imageShadow: true,
  cardBackground: '#FDFBF4',
  cardRadius: 28,
  cardShadow: 'soft',
  badgePosition: 'top-left',
  wishlistPosition: 'top-right',
  priceColor: '#0F3527',
  discountBadgeStyle: 'gold',
  hoverEffect: 'lift',
};

/** Extra named presets offered in the Product Card Designer. */
export const CARD_PRESETS: { id: string; label: string; patch: Partial<CardStageConfig> }[] = [
  { id: 'pink-circle', label: 'Blush Circle (Reference)', patch: { preset: 'organic-circle', backgroundColor: '#F2CFD1', backgroundColor2: '#F8E4E2' } },
  { id: 'sage-circle', label: 'Sage Circle', patch: { preset: 'organic-circle', backgroundColor: '#C9DABD', backgroundColor2: '#DFF0E2' } },
  { id: 'blob-gold', label: 'Gold Blob', patch: { preset: 'organic-blob', backgroundColor: '#E9D6A8', backgroundColor2: '#F4E6C4' } },
  { id: 'arch-mint', label: 'Mint Arch', patch: { preset: 'arch', backgroundColor: '#D8EDDF', backgroundColor2: '#E8F5EA' } },
  { id: 'soft-square', label: 'Soft Square', patch: { preset: 'soft-square', backgroundColor: '#E9E4F5', backgroundColor2: '#F2EEF9' } },
  { id: 'transparent', label: 'No Background', patch: { preset: 'transparent' } },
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
