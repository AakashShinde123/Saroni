/**
 * SARONI DESIGN SYSTEM — canonical defaults & validation
 * -------------------------------------------------------
 * Shared by the Design Studio API (validation) and documented for the
 * frontend fallbacks. Everything an admin can configure is defined here.
 */

/* ----------------------------- product card ----------------------------- */
// Layer 1: decorative background (circle / blob / arch — independent of image)
// Layer 2: transparent product packshot on top
// Reference look: soft pink organic circle behind a transparent packshot.
const CARD_DEFAULT = {
  // decorative background layer
  preset: 'organic-circle',        // organic-circle | organic-blob | arch | soft-square | transparent
  backgroundColor: '#F2CFD1',      // soft Saroni blush pink (reference look)
  backgroundColor2: '#F8E4E2',     // gradient second stop
  backgroundGradient: false,
  backgroundOpacity: 0.9,
  backgroundSize: 74,              // % of stage width
  backgroundPositionX: 50,         // %
  backgroundPositionY: 50,         // %
  // packshot layer
  imageScale: 0.94,                // 0.5–1.4 multiplier on the base box
  imagePositionX: 50,              // %
  imagePositionY: 52,              // %
  imageMaxWidth: 84,               // % of stage
  imageMaxHeight: 84,              // % of stage
  imagePadding: 6,                 // % extra inset
  imageShadow: true,
  // card surface
  cardBackground: '#FDFBF4',
  cardRadius: 28,                  // px
  cardShadow: 'soft',              // none | soft | lifted
  // chrome
  badgePosition: 'top-left',       // top-left | top-right
  wishlistPosition: 'top-right',   // top-right | top-left
  priceColor: '#0F3527',
  discountBadgeStyle: 'gold',      // gold | green | pink
  hoverEffect: 'lift',             // lift | zoom | none
};

const CARD_PRESET_VALUES = {
  preset: ['organic-circle', 'organic-blob', 'arch', 'soft-square', 'transparent'],
  cardShadow: ['none', 'soft', 'lifted'],
  badgePosition: ['top-left', 'top-right'],
  wishlistPosition: ['top-left', 'top-right'],
  discountBadgeStyle: ['gold', 'green', 'pink'],
  hoverEffect: ['lift', 'zoom', 'none'],
};

const CARD_RANGES = {
  backgroundOpacity: [0, 1],
  backgroundSize: [30, 100],
  backgroundPositionX: [0, 100],
  backgroundPositionY: [0, 100],
  imageScale: [0.5, 1.4],
  imagePositionX: [0, 100],
  imagePositionY: [0, 100],
  imageMaxWidth: [40, 100],
  imageMaxHeight: [40, 100],
  imagePadding: [0, 20],
  cardRadius: [0, 48],
};

const COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const CARD_COLORS = ['backgroundColor', 'backgroundColor2', 'cardBackground', 'priceColor'];
const CARD_BOOLEANS = ['backgroundGradient', 'imageShadow'];

/** Clamp/validate a card config; unknown keys are dropped, bad values coerced. */
function sanitizeCardConfig(input = {}) {
  const out = { ...CARD_DEFAULT };
  for (const [k, v] of Object.entries(input || {})) {
    if (!(k in CARD_DEFAULT)) continue; // whitelist
    if (CARD_COLORS.includes(k)) {
      if (typeof v === 'string' && (COLOR_RE.test(v) || v === 'transparent')) out[k] = v;
    } else if (CARD_PRESET_VALUES[k]) {
      if (CARD_PRESET_VALUES[k].includes(v)) out[k] = v;
    } else if (CARD_BOOLEANS.includes(k)) {
      out[k] = Boolean(v);
    } else if (k in CARD_RANGES) {
      const [min, max] = CARD_RANGES[k];
      const n = Number(v);
      if (Number.isFinite(n)) out[k] = Math.min(max, Math.max(min, n));
    }
  }
  return out;
}

/* -------------------------------- theme --------------------------------- */
const THEME_DEFAULT = {
  colors: {
    forest: '#0F3527',
    forestLight: '#1D5C42',
    forestDark: '#0A241B',
    forestPale: '#DCE9DA',
    botanical: '#2E7D5B',
    ivory: '#FAF6EB',
    mint: '#DCF0E1',
    sage: '#B7CBA9',
    champagne: '#E0C37E',
    goldLight: '#F2E2AE',
    goldDark: '#B9902F',
    turmeric: '#D9A441',
    rose: '#ECC9C4',
    terracotta: '#C4693F',
    teal: '#6FB5AC',
    lavender: '#DFD8F4',
    charcoal: '#1F2620',
    bark: '#7A5530',
  },
  // named palettes the admin saved in the Brand Theme editor
  palettes: [
    {
      name: 'Saroni Signature (Option A · Botanical Luxury)',
      colors: { forest: '#0F3527', botanical: '#2E7D5B', ivory: '#FAF6EB', mint: '#DCF0E1', sage: '#B7CBA9', champagne: '#E0C37E', terracotta: '#C4693F', charcoal: '#1F2620' },
    },
    {
      name: 'Editorial Wellness (Option B)',
      colors: { forest: '#3E3E2C', botanical: '#5B6B46', ivory: '#FAF3E8', mint: '#EAE4D4', sage: '#C9C2A8', champagne: '#D9B98A', terracotta: '#B97356', charcoal: '#2B2A24' },
    },
    {
      name: 'Botanical Science (Option C)',
      colors: { forest: '#0E2E2A', botanical: '#22716A', ivory: '#F8F7F2', mint: '#DFF2EC', sage: '#AECBC2', champagne: '#DFC584', terracotta: '#C4693F', charcoal: '#1E2826' },
    },
  ],
};

const THEME_COLOR_KEYS = Object.keys(THEME_DEFAULT.colors);

function sanitizeThemeConfig(input = {}) {
  const out = { colors: { ...THEME_DEFAULT.colors }, palettes: THEME_DEFAULT.palettes };
  if (input && typeof input.colors === 'object') {
    for (const [k, v] of Object.entries(input.colors)) {
      if (THEME_COLOR_KEYS.includes(k) && typeof v === 'string' && COLOR_RE.test(v)) {
        out.colors[k] = v;
      }
    }
  }
  if (Array.isArray(input.palettes)) {
    const clean = [];
    for (const p of input.palettes.slice(0, 24)) {
      if (!p || typeof p.name !== 'string' || typeof p.colors !== 'object') continue;
      const colors = {};
      for (const [k, v] of Object.entries(p.colors)) {
        if (THEME_COLOR_KEYS.includes(k) && typeof v === 'string' && COLOR_RE.test(v)) colors[k] = v;
      }
      if (Object.keys(colors).length) clean.push({ name: p.name.slice(0, 60), colors });
    }
    if (clean.length) out.palettes = clean;
  }
  return out;
}

/* ------------------------------- sections ------------------------------- */
const SECTION_DEFAULT = {
  overlayOpacity: 0.35,       // dark overlay above section artwork (campaign)
  backgroundTint: null,       // '#hex' or null
  imageScale: 1,              // 0.6–1.6
  imagePositionY: 50,         // %
  fit: 'cover',               // cover | contain
};

function sanitizeSectionConfig(input = {}) {
  const out = { ...SECTION_DEFAULT };
  for (const [k, v] of Object.entries(input || {})) {
    if (!(k in SECTION_DEFAULT)) continue;
    if (k === 'backgroundTint') {
      if (v === null || (typeof v === 'string' && COLOR_RE.test(v))) out[k] = v;
    } else if (k === 'fit') {
      if (v === 'cover' || v === 'contain') out[k] = v;
    } else {
      const n = Number(v);
      if (Number.isFinite(n)) {
        if (k === 'overlayOpacity') out[k] = Math.min(1, Math.max(0, n));
        if (k === 'imageScale') out[k] = Math.min(1.6, Math.max(0.6, n));
        if (k === 'imagePositionY') out[k] = Math.min(100, Math.max(0, n));
      }
    }
  }
  return out;
}

const KINDS = ['card', 'section', 'theme'];
const KEYS = {
  card: null, // any: 'default' or a category slug
  section: null, // any: registry asset id
  theme: ['global'], // only 'global'
};

module.exports = {
  CARD_DEFAULT,
  CARD_RANGES,
  CARD_PRESET_VALUES,
  THEME_DEFAULT,
  THEME_COLOR_KEYS,
  SECTION_DEFAULT,
  KINDS,
  KEYS,
  COLOR_RE,
  sanitizeCardConfig,
  sanitizeThemeConfig,
  sanitizeSectionConfig,
};
