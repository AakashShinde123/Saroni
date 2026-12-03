/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        /* ── Saroni Design System tokens ──
           Every color is a CSS variable of RGB channels, so the Brand Theme
           editor (Admin → Design Studio) can retheme the whole site at
           runtime while all Tailwind opacity modifiers keep working. */
        botanical: 'rgb(var(--saroni-botanical) / <alpha-value>)',
        sage: 'rgb(var(--saroni-sage) / <alpha-value>)',
        champagne: 'rgb(var(--saroni-champagne) / <alpha-value>)',
        lavender: 'rgb(var(--saroni-lavender) / <alpha-value>)',
        mint: 'rgb(var(--saroni-mint) / <alpha-value>)',
        turmeric: 'rgb(var(--saroni-turmeric) / <alpha-value>)',
        rose: 'rgb(var(--saroni-rose) / <alpha-value>)',
        terracotta: 'rgb(var(--saroni-terracotta) / <alpha-value>)',
        teal: 'rgb(var(--saroni-teal) / <alpha-value>)',

        /* ── Nature × Science environment expansion ──
           Forest / Ocean / Earth-minerals / Science — complementary tokens
           that extend (never replace) the approved Saroni palette.
           See docs/design-system/ENVIRONMENT_COLOUR_TOKENS.md. */
        ocean: {
          DEFAULT: 'rgb(var(--saroni-ocean) / <alpha-value>)',
          light:   'rgb(var(--saroni-ocean-light) / <alpha-value>)',
          dark:    'rgb(var(--saroni-ocean-dark) / <alpha-value>)',
          deep:    'rgb(var(--saroni-ocean-deep) / <alpha-value>)',
        },
        navy: {
          DEFAULT: 'rgb(var(--saroni-navy) / <alpha-value>)',
          light:   'rgb(var(--saroni-navy-light) / <alpha-value>)',
          dark:    'rgb(var(--saroni-navy-dark) / <alpha-value>)',
          pale:    'rgb(var(--saroni-navy-pale) / <alpha-value>)',
        },
        violet: {
          DEFAULT: 'rgb(var(--saroni-violet) / <alpha-value>)',
          light:   'rgb(var(--saroni-violet-light) / <alpha-value>)',
          dark:    'rgb(var(--saroni-violet-dark) / <alpha-value>)',
        },
        lilac:      'rgb(var(--saroni-lilac) / <alpha-value>)',
        aqua:       'rgb(var(--saroni-aqua) / <alpha-value>)',
        seafoam:    'rgb(var(--saroni-seafoam) / <alpha-value>)',
        mineral:    'rgb(var(--saroni-mineral) / <alpha-value>)',
        sandstone:  'rgb(var(--saroni-sandstone) / <alpha-value>)',
        cream:      'rgb(var(--saroni-cream) / <alpha-value>)',
        blush:      'rgb(var(--saroni-blush) / <alpha-value>)',

        forest: {
          DEFAULT: 'rgb(var(--saroni-forest) / <alpha-value>)',
          light:   'rgb(var(--saroni-forest-light) / <alpha-value>)',
          muted:   'rgb(var(--saroni-forest-muted) / <alpha-value>)',
          dark:    'rgb(var(--saroni-forest-dark) / <alpha-value>)',
          pale:    'rgb(var(--saroni-forest-pale) / <alpha-value>)',
        },
        moss: {
          DEFAULT: 'rgb(var(--saroni-sage) / <alpha-value>)',
          light:   'rgb(var(--saroni-mint) / <alpha-value>)',
          dark:    'rgb(var(--saroni-forest-light) / <alpha-value>)',
        },
        bark: {
          DEFAULT: 'rgb(var(--saroni-bark) / <alpha-value>)',
          light:   'rgb(var(--saroni-gold-dark) / <alpha-value>)',
          pale:    'rgb(var(--saroni-gold-light) / <alpha-value>)',
        },
        fern: 'rgb(var(--saroni-sage) / <alpha-value>)',
        dew:  'rgb(var(--saroni-ivory) / <alpha-value>)',
        leaf: 'rgb(var(--saroni-forest-light) / <alpha-value>)',
        gold: {
          DEFAULT: 'rgb(var(--saroni-champagne) / <alpha-value>)',
          light:   'rgb(var(--saroni-gold-light) / <alpha-value>)',
          dark:    'rgb(var(--saroni-gold-dark) / <alpha-value>)',
        },
        ivory:      'rgb(var(--saroni-ivory) / <alpha-value>)',
        card:       'rgb(var(--saroni-ivory) / <alpha-value>)',
        charcoal:   'rgb(var(--saroni-charcoal) / <alpha-value>)',
        stone:      'rgb(var(--saroni-stone) / <alpha-value>)',
        muted:      'rgb(var(--saroni-forest-muted) / <alpha-value>)',
        border:     'rgb(var(--saroni-border) / <alpha-value>)',
        destructive:'rgb(var(--saroni-destructive) / <alpha-value>)',
        success:    'rgb(var(--saroni-forest-light) / <alpha-value>)',
      },
      fontFamily: {
        serif: ['"Fraunces Variable"', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['"Inter Variable"', 'DM Sans', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-xl': ['clamp(2.6rem, 5vw, 4.4rem)', { lineHeight: '1.05', fontWeight: '400' }],
        'display-lg': ['clamp(2.2rem, 4vw, 3.4rem)', { lineHeight: '1.1', fontWeight: '400' }],
        'display': ['clamp(1.7rem, 3vw, 2.4rem)', { lineHeight: '1.15', fontWeight: '400' }],
        'heading': ['24px', { lineHeight: '1.4', fontWeight: '600' }],
      },
      borderRadius: {
        card: '12px',
      },
      boxShadow: {
        card: '0 2px 8px rgba(16,59,47,0.06)',
        'card-hover': '0 12px 32px rgba(16,59,47,0.14)',
        'soft': '0 4px 16px rgba(16,59,47,0.08)',
        'forest-glow': '0 0 24px rgba(16,59,47,0.18)',
        'navy-glow': '0 0 24px rgba(23,43,73,0.22)',
        'violet-glow': '0 8px 32px rgba(119,101,143,0.35)',
      },
      keyframes: {
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'gold-pulse': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.4)', opacity: '0' },
        },
        'draw-check': {
          '0%': { strokeDashoffset: '100' },
          '100%': { strokeDashoffset: '0' },
        },
        'drift': {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'zen-float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'shimmer': 'shimmer 1.5s infinite ease-in-out',
        'gold-pulse': 'gold-pulse 2s infinite',
        'draw-check': 'draw-check 400ms ease-out forwards',
        'drift': 'drift 30s linear infinite',
        'fade-in-up': 'fade-in-up 300ms ease-out forwards',
        'zen-float': 'zen-float 3.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
