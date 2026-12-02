# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** Saroni Wellness
**Updated:** 2026-11-30
**Category:** E-commerce Luxury

---

## Global Rules

### Color Palette

| Role | Hex | CSS Variable |
|------|-----|--------------|
| Primary / CTA | `#A16207` | `gold.DEFAULT` |
| CTA hover / small gold text | `#7C4A00` | `gold.dark` |
| Secondary | `#556B51` | `forest.DEFAULT` |
| Secondary hover | `#62785D` | `forest.light` |
| Soft botanical surface | `#E7ECE3` | `forest.pale` |
| Background | `#FAF7F2` | `ivory` |
| Card surface | `#FFFFFF` | `card` |
| Primary text | `#1C1917` | `charcoal` |
| Secondary text | `#6B6358` | `stone` |
| Border | `#D6D3D1` | `border` |

**Color Notes:** Warm ivory, soft sage, and restrained antique gold. Use forest as a supporting color rather than a dominant page background; reserve gold for primary actions and concise accents.

### Typography

- **Heading Font:** Playfair Display (Next.js font variable `--font-serif`)
- **Body Font:** DM Sans (Next.js font variable `--font-sans`)
- **Mood:** editorial, calm, modern, natural, confident
- **Loading:** Fonts are loaded with `next/font` in the root layout; do not add a separate Google Fonts CSS import.

### Spacing Variables

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | `4px` / `0.25rem` | Tight gaps |
| `--space-sm` | `8px` / `0.5rem` | Icon gaps, inline spacing |
| `--space-md` | `16px` / `1rem` | Standard padding |
| `--space-lg` | `24px` / `1.5rem` | Section padding |
| `--space-xl` | `32px` / `2rem` | Large gaps |
| `--space-2xl` | `48px` / `3rem` | Section margins |
| `--space-3xl` | `64px` / `4rem` | Hero padding |

### Shadow Depths

| Token | Value | Usage |
|-------|-------|-------|
| `shadow-card` | `0 2px 8px rgba(28,25,23,0.06)` | Cards and controls |
| `shadow-card-hover` | `0 12px 32px rgba(28,25,23,0.12)` | Hovered cards |
| `shadow-soft` | `0 4px 16px rgba(28,25,23,0.07)` | Low-elevation surfaces |

---

## Component Specs

### Buttons

```css
/* Primary Button */
.btn-primary {
  background: #A16207;
  color: white;
  padding: 12px 24px;
  border-radius: 12px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}

.btn-primary:hover {
  background: #7C4A00;
  transform: translateY(-1px);
}

/* Secondary Button */
.btn-secondary {
  background: transparent;
  color: #556B51;
  border: 1.5px solid #556B51;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}
```

### Cards

```css
.card {
  background: #FFFFFF;
  border: 1px solid #E7ECE3;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(28,25,23,0.06);
  transition: all 200ms ease;
}

.card:hover {
  box-shadow: 0 12px 32px rgba(28,25,23,0.12);
  transform: translateY(-2px);
}
```

### Inputs

```css
.input {
  padding: 12px 16px;
  border: 1px solid #D6D3D1;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 200ms ease;
}

.input:focus {
  border-color: #556B51;
  outline: none;
  box-shadow: 0 0 0 3px rgba(85,107,81,0.15);
}
```

### Modals

```css
.modal-overlay {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
}

.modal {
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 12px 32px rgba(28,25,23,0.12);
  max-width: 500px;
  width: 90%;
}
```

---

## Style Guidelines

**Style:** Heritage Luxe editorial

**Keywords:** Warm paper surfaces, botanical accents, editorial serif headlines, clear product photography, restrained gold details, comfortable whitespace

**Best For:** Premium Ayurvedic wellness and lifestyle e-commerce

**Key Effects:** Subtle page and section reveals, product-card lift, responsive image motion, clear hover/focus feedback, 150–300ms transitions. Respect `prefers-reduced-motion`.

### Page Pattern

**Pattern Name:** Feature-Rich Showcase

- **CTA Placement:** Above fold
- **Section Order:** Hero > Features > CTA

---

## Anti-Patterns (Do NOT Use)

- ❌ Large dark-green panels as the default section treatment
- ❌ Glassmorphism, gradient text, floating orbs, or decorative neural animations
- ❌ Competing accent colors or overly dense layouts

### Additional Forbidden Patterns

- ❌ **Emojis as icons** — Use SVG icons (Heroicons, Lucide, Simple Icons)
- ❌ **Missing cursor:pointer** — All clickable elements must have cursor:pointer
- ❌ **Layout-shifting hovers** — Avoid scale transforms that shift layout
- ❌ **Low contrast text** — Maintain 4.5:1 minimum contrast ratio
- ❌ **Instant state changes** — Always use transitions (150-300ms)
- ❌ **Invisible focus states** — Focus states must be visible for a11y

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] No emojis used as icons (use SVG instead)
- [ ] All icons from consistent icon set (Heroicons/Lucide)
- [ ] `cursor-pointer` on all clickable elements
- [ ] Hover states with smooth transitions (150-300ms)
- [ ] Light mode: text contrast 4.5:1 minimum
- [ ] Focus states visible for keyboard navigation
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive: 375px, 768px, 1024px, 1440px
- [ ] No content hidden behind fixed navbars
- [ ] No horizontal scroll on mobile
