# Saroni Wellness Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the entire Saroni Wellness frontend from orange/green tech-pharma aesthetic to Heritage Luxe Ayurvedic (forest green, antique gold, Cormorant/Montserrat typography) with Motion animations, Indian e-commerce UX patterns, and rebranded AI features.

**Architecture:** Replace Tailwind design tokens + globals.css, rebuild all shared components as React components (replacing CSS-class-only approach), then update each page group in dependency order. Motion library (already installed) replaces framer-motion for animations. Existing API layer, state management (Zustand/React Query), and auth (Firebase) remain untouched.

**Tech Stack:** Next.js 14, React 18, Tailwind 3.4, Motion (`motion/react`), Lucide React, TypeScript, Cormorant + Montserrat (Google Fonts)

**Spec:** `docs/superpowers/specs/2026-04-01-saroni-redesign-design.md`

---

## File Structure

### New files to create:
```
frontend/src/
├── components/
│   ├── ui/
│   │   ├── Button.tsx              # Primary, Secondary, Ghost button variants
│   │   ├── ProductCard.tsx         # Reusable product card with hover/mobile states
│   │   ├── Card.tsx                # Generic card wrapper
│   │   ├── Input.tsx               # Form input with label, error, focus ring
│   │   ├── Badge.tsx               # Status/category pill badges
│   │   ├── Toast.tsx               # Toast notification component
│   │   ├── ToastProvider.tsx       # Toast context + portal
│   │   ├── Modal.tsx               # Modal with overlay + slide-up
│   │   ├── Skeleton.tsx            # Warm ivory shimmer skeletons
│   │   ├── Divider.tsx             # Standard + decorative gold dividers
│   │   ├── StarRating.tsx          # Gold SVG star rating display
│   │   └── index.ts               # Barrel export
│   ├── layout/
│   │   ├── Header.tsx              # REWRITE — new nav structure
│   │   ├── Footer.tsx              # REWRITE — forest green footer
│   │   ├── ClientLayout.tsx        # UPDATE — remove old animation providers
│   │   ├── MobileDrawer.tsx        # New slide-in mobile nav drawer
│   │   ├── SearchOverlay.tsx       # New full-width search overlay
│   │   └── AdminSidebar.tsx        # New admin sidebar nav
│   ├── sections/
│   │   ├── Hero.tsx                # Homepage hero section
│   │   ├── TrustStrip.tsx          # Heritage trust bar
│   │   ├── ShopByConcern.tsx       # Merged concern tabs + product grid
│   │   ├── VaidyaPromo.tsx         # AI Vaidya promo section
│   │   └── Testimonials.tsx        # Testimonial cards/carousel
│   ├── product/
│   │   ├── ImageGallery.tsx        # Product image gallery with zoom + mobile swipe
│   │   ├── ProductInfo.tsx         # Right column product info
│   │   ├── ProductTabs.tsx         # Description/Ingredients/HowToUse/Reviews tabs
│   │   ├── FrequentlyBought.tsx    # "Complete Your Routine" bundle section
│   │   ├── StickyAddToBar.tsx      # Mobile sticky add-to-bag bar
│   │   └── PincodeCheck.tsx        # Pincode delivery check input
│   ├── cart/
│   │   ├── CartItem.tsx            # Single cart item row with animations
│   │   └── OrderSummary.tsx        # Cart/checkout order summary sidebar
│   ├── checkout/
│   │   ├── StepIndicator.tsx       # Checkout step progress (1-2-3)
│   │   ├── AddressStep.tsx         # Address form with pincode auto-fill
│   │   └── PaymentStep.tsx         # Payment method selection
│   ├── ai/
│   │   ├── VaidyaBanner.tsx        # Shared forest green header banner
│   │   ├── ChatInterface.tsx       # AI chat — messages, input, typing indicator
│   │   ├── ConcernGrid.tsx         # 6 concern selection cards
│   │   ├── UploadArea.tsx          # Shared upload component (skin/face/reports)
│   │   ├── AIResultCard.tsx        # Shared AI result display with disclaimer
│   │   └── AIDisclaimer.tsx        # Per-response disclaimer line
│   ├── account/
│   │   ├── AccountSidebar.tsx      # Account nav sidebar
│   │   └── OrderTimeline.tsx       # Vertical order status timeline
│   └── animations/
│       ├── ScrollReveal.tsx        # Intersection Observer + Motion fade/slide
│       ├── StaggerChildren.tsx     # Staggered children entrance
│       ├── GoldShimmer.tsx         # Button hover shimmer effect
│       ├── FlyToCart.tsx           # Product-to-cart fly animation
│       └── index.ts               # Barrel export (replaces old animations/index.ts)
```

### Files to modify:
```
frontend/tailwind.config.js         # New color palette + fonts
frontend/src/app/globals.css         # Complete rewrite of design tokens
frontend/src/app/layout.tsx          # Font imports, updated providers
frontend/src/app/page.tsx            # Homepage — complete rebuild
frontend/src/app/products/page.tsx   # Product listing redesign
frontend/src/app/products/[slug]/page.tsx  # Product detail redesign
frontend/src/app/cart/page.tsx       # Cart redesign
frontend/src/app/checkout/page.tsx   # Checkout redesign
frontend/src/app/checkout/success/page.tsx  # Success page redesign
frontend/src/app/ai-consultant/page.tsx     # AI consultant rebrand
frontend/src/app/skin-diagnosis/page.tsx    # Skin Wisdom rebrand
frontend/src/app/face-reading/page.tsx      # Facial Wellness rebrand
frontend/src/app/medical-reports/page.tsx   # Report Insights rebrand
frontend/src/app/auth/login/page.tsx        # Auth redesign
frontend/src/app/auth/signup/page.tsx       # Auth redesign
frontend/src/app/auth/forgot-password/page.tsx  # Auth redesign
frontend/src/app/account/page.tsx           # Account redesign
frontend/src/app/account/profile/page.tsx   # Profile redesign
frontend/src/app/account/addresses/page.tsx # Addresses redesign
frontend/src/app/orders/page.tsx            # Orders redesign
frontend/src/app/orders/[id]/page.tsx       # Order detail redesign
frontend/src/app/wishlist/page.tsx          # Wishlist redesign
frontend/src/app/returns/page.tsx           # Returns redesign
frontend/src/app/support/page.tsx           # Support redesign
frontend/src/app/about/page.tsx             # About — receives brand story
frontend/src/app/admin/layout.tsx           # Admin layout with new sidebar
frontend/src/app/admin/page.tsx             # Admin dashboard redesign
frontend/src/app/admin/products/page.tsx    # Admin products redesign
frontend/src/app/admin/orders/page.tsx      # Admin orders redesign
frontend/src/app/admin/customers/page.tsx   # Admin customers redesign
frontend/src/app/admin/analytics/page.tsx   # Admin analytics redesign
frontend/src/app/admin/categories/page.tsx  # Admin categories redesign
frontend/src/app/admin/inventory/page.tsx   # Admin inventory redesign
frontend/src/app/admin/returns/page.tsx     # Admin returns redesign
frontend/src/app/admin/support/page.tsx     # Admin support redesign
frontend/src/app/admin/chat/page.tsx        # Admin chat redesign
frontend/src/app/admin/settings/page.tsx    # Admin settings redesign
```

### Files to delete:
```
frontend/src/components/animations/AIBackground.tsx      # FloatingOrbs, NeuralNetwork, etc.
frontend/src/components/animations/LoadingAnimations.tsx  # DNALoader, PillLoader, etc.
frontend/src/components/animations/CartAnimation.tsx      # Replace with new FlyToCart
frontend/src/components/animations/index.ts              # Replace with new barrel
```

---

## Phase 1: Design Tokens & Foundation

### Task 1: Update Tailwind Config

**Files:**
- Modify: `frontend/tailwind.config.js`

- [ ] **Step 1: Replace the tailwind config with new design tokens**

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#1B3A2D',
          light: '#4A7C5E',
          muted: '#8BAF9C',
        },
        gold: {
          DEFAULT: '#A16207',
          light: '#E8D5A3',
          dark: '#7C4A00',
        },
        ivory: '#FAF7F2',
        card: '#FFFFFF',
        charcoal: '#1C1917',
        stone: '#6B6358',
        muted: '#A39B8F',
        border: '#D6D3D1',
        destructive: '#B44040',
        success: '#3D7A4A',
      },
      fontFamily: {
        serif: ['Cormorant', 'serif'],
        sans: ['Montserrat', 'sans-serif'],
      },
      fontSize: {
        'display-xl': ['64px', { lineHeight: '1.1', fontWeight: '700' }],
        'display-lg': ['44px', { lineHeight: '1.2', fontWeight: '700' }],
        'display': ['32px', { lineHeight: '1.3', fontWeight: '600' }],
        'heading': ['24px', { lineHeight: '1.4', fontWeight: '600' }],
      },
      borderRadius: {
        card: '12px',
      },
      boxShadow: {
        card: '0 2px 8px rgba(0,0,0,0.06)',
        'card-hover': '0 12px 32px rgba(27,58,45,0.12)',
        'soft': '0 4px 16px rgba(27,58,45,0.08)',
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
      },
      animation: {
        'shimmer': 'shimmer 1.5s infinite ease-in-out',
        'gold-pulse': 'gold-pulse 2s infinite',
        'draw-check': 'draw-check 400ms ease-out forwards',
        'drift': 'drift 30s linear infinite',
        'fade-in-up': 'fade-in-up 300ms ease-out forwards',
      },
    },
  },
  plugins: [],
};
```

- [ ] **Step 2: Verify Tailwind config loads**

Run: `cd frontend && npx tailwindcss --help`
Expected: No config parse errors

- [ ] **Step 3: Commit**

```bash
git add frontend/tailwind.config.js
git commit -m "feat: replace Tailwind design tokens with Heritage Luxe palette"
```

---

### Task 2: Rewrite globals.css

**Files:**
- Modify: `frontend/src/app/globals.css`

- [ ] **Step 1: Replace globals.css with new design system**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* ============================================
   SARONI WELLNESS — Heritage Luxe Design System
   ============================================ */

@layer base {
  html {
    scroll-behavior: smooth;
  }

  body {
    @apply bg-ivory text-charcoal font-sans antialiased;
    font-size: 16px;
    line-height: 1.6;
  }

  h1, h2, h3 {
    @apply font-serif;
  }

  /* Scrollbar */
  ::-webkit-scrollbar {
    width: 8px;
  }
  ::-webkit-scrollbar-track {
    @apply bg-ivory;
  }
  ::-webkit-scrollbar-thumb {
    @apply bg-border rounded-full;
  }
  ::-webkit-scrollbar-thumb:hover {
    @apply bg-stone;
  }

  /* Selection */
  ::selection {
    @apply bg-gold/20 text-charcoal;
  }

  /* Focus ring */
  :focus-visible {
    @apply outline-2 outline-offset-2 outline-forest;
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
}

@layer components {
  /* Gold shimmer sweep for buttons */
  .shimmer-hover {
    position: relative;
    overflow: hidden;
  }
  .shimmer-hover::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      105deg,
      transparent 40%,
      rgba(255,255,255,0.3) 45%,
      rgba(255,255,255,0.3) 55%,
      transparent 60%
    );
    transform: translateX(-100%);
    transition: none;
  }
  .shimmer-hover:hover::after {
    transform: translateX(100%);
    transition: transform 600ms ease;
  }

  /* Skeleton loader */
  .skeleton {
    @apply bg-gradient-to-r from-ivory via-gold-light/30 to-ivory;
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite ease-in-out;
  }

  /* Gold decorative divider */
  .divider-gold {
    @apply h-px bg-gold/40 my-8;
  }

  /* Botanical pattern overlay */
  .botanical-overlay {
    background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 5 Q35 15 30 25 Q25 15 30 5Z' fill='%231B3A2D' opacity='0.03'/%3E%3C/svg%3E");
    background-repeat: repeat;
  }

  /* Sticky add-to-bag bar */
  .sticky-add-bar {
    @apply fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-border px-4 py-3;
    @apply flex items-center justify-between gap-3;
    @apply lg:hidden;
  }
}

@layer utilities {
  /* Text that uses gold safely (large only) */
  .text-gold-safe {
    @apply text-gold;
    /* Only use at 24px+ or for icons/borders */
  }
  .text-gold-small {
    @apply text-gold-dark;
    /* Use for text below 24px */
  }
}
```

- [ ] **Step 2: Verify the CSS compiles**

Run: `cd frontend && npx next lint 2>&1 | head -20`
Expected: No CSS-related errors

- [ ] **Step 3: Commit**

```bash
git add frontend/src/app/globals.css
git commit -m "feat: rewrite globals.css with Heritage Luxe design system"
```

---

### Task 3: Setup Fonts in Root Layout

**Files:**
- Modify: `frontend/src/app/layout.tsx`

- [ ] **Step 1: Read current layout.tsx**

Read the file to understand current font setup and providers structure.

- [ ] **Step 2: Update font imports and HTML classes**

Replace the existing font imports (Inter/Poppins) with Cormorant + Montserrat using `next/font/google`. Update the `<html>` and `<body>` classes. Keep all existing providers and layout structure intact.

```tsx
import { Cormorant, Montserrat } from 'next/font/google';

const cormorant = Cormorant({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});
```

Update the `<html>` tag:
```tsx
<html lang="en" className={`${cormorant.variable} ${montserrat.variable}`}>
```

Remove the old Google Fonts `@import` from globals.css if using `next/font` (next/font is preferred for performance).

- [ ] **Step 3: Update tailwind.config.js to use CSS variables**

```js
fontFamily: {
  serif: ['var(--font-serif)', 'Cormorant', 'serif'],
  sans: ['var(--font-sans)', 'Montserrat', 'sans-serif'],
},
```

- [ ] **Step 4: Verify fonts load**

Run: `cd frontend && npx next build 2>&1 | tail -20`
Expected: Build succeeds, no font errors

- [ ] **Step 5: Commit**

```bash
git add frontend/src/app/layout.tsx frontend/tailwind.config.js frontend/src/app/globals.css
git commit -m "feat: setup Cormorant + Montserrat fonts via next/font"
```

---

## Phase 2: Shared UI Components

### Task 4: Button Component

**Files:**
- Create: `frontend/src/components/ui/Button.tsx`

- [ ] **Step 1: Create the Button component**

```tsx
'use client';

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-gold text-white shimmer-hover hover:bg-gold-dark active:scale-[0.97] shadow-sm hover:shadow-md',
  secondary:
    'border-[1.5px] border-forest text-forest bg-transparent hover:bg-forest hover:text-white active:scale-[0.97]',
  ghost:
    'text-stone hover:text-forest bg-transparent hover:underline underline-offset-4',
  destructive:
    'bg-destructive text-white hover:bg-destructive/90 active:scale-[0.97]',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-sm min-h-[36px]',
  md: 'px-6 py-3 text-sm min-h-[44px]',
  lg: 'px-8 py-4 text-base min-h-[48px]',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, className, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={twMerge(
          'inline-flex items-center justify-center gap-2 rounded-lg font-sans font-medium',
          'transition-all duration-200 ease-out cursor-pointer',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/ui/Button.tsx
git commit -m "feat: add Button component with primary/secondary/ghost/destructive variants"
```

---

### Task 5: Card, Badge, Input, StarRating, Divider Components

**Files:**
- Create: `frontend/src/components/ui/Card.tsx`
- Create: `frontend/src/components/ui/Badge.tsx`
- Create: `frontend/src/components/ui/Input.tsx`
- Create: `frontend/src/components/ui/StarRating.tsx`
- Create: `frontend/src/components/ui/Divider.tsx`

- [ ] **Step 1: Create Card.tsx**

```tsx
import { type HTMLAttributes, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  children: ReactNode;
}

export function Card({ hover = false, className, children, ...props }: CardProps) {
  return (
    <div
      className={twMerge(
        'bg-card border border-border rounded-card',
        hover && 'transition-all duration-250 ease-out hover:-translate-y-1 hover:shadow-card-hover',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
```

- [ ] **Step 2: Create Badge.tsx**

```tsx
import { twMerge } from 'tailwind-merge';

type BadgeVariant = 'default' | 'forest' | 'gold' | 'success' | 'destructive' | 'muted';

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-forest/10 text-forest',
  forest: 'bg-forest text-white',
  gold: 'bg-gold/15 text-gold-dark',
  success: 'bg-success/15 text-success',
  destructive: 'bg-destructive/15 text-destructive',
  muted: 'bg-muted/20 text-stone',
};

export function Badge({ variant = 'default', className, children }: BadgeProps) {
  return (
    <span
      className={twMerge(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-sans font-medium',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
```

- [ ] **Step 3: Create Input.tsx**

```tsx
import { forwardRef, type InputHTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, id, required, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-sans font-medium text-charcoal mb-1.5">
            {label}
            {required && <span className="text-destructive ml-0.5">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          required={required}
          className={twMerge(
            'w-full border border-border rounded-lg px-4 py-3 font-sans text-base text-charcoal',
            'placeholder:text-muted bg-white',
            'focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent',
            'transition-shadow duration-200',
            error && 'border-destructive focus:ring-destructive',
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1.5 text-sm text-destructive font-sans">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
```

- [ ] **Step 4: Create StarRating.tsx**

```tsx
interface StarRatingProps {
  rating: number;
  max?: number;
  size?: number;
  className?: string;
}

export function StarRating({ rating, max = 5, size = 16, className = '' }: StarRatingProps) {
  return (
    <div className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${rating} out of ${max} stars`}>
      {Array.from({ length: max }, (_, i) => {
        const fill = Math.min(1, Math.max(0, rating - i));
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 20 20" fill="none">
            <defs>
              <linearGradient id={`star-fill-${i}-${rating}`}>
                <stop offset={`${fill * 100}%`} stopColor="#A16207" />
                <stop offset={`${fill * 100}%`} stopColor="#D6D3D1" />
              </linearGradient>
            </defs>
            <path
              d="M10 1l2.39 4.84 5.34.78-3.87 3.77.91 5.32L10 13.27l-4.77 2.44.91-5.32L2.27 6.62l5.34-.78L10 1z"
              fill={`url(#star-fill-${i}-${rating})`}
            />
          </svg>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 5: Create Divider.tsx**

```tsx
import { twMerge } from 'tailwind-merge';

interface DividerProps {
  variant?: 'default' | 'gold';
  className?: string;
}

export function Divider({ variant = 'default', className }: DividerProps) {
  return (
    <hr
      className={twMerge(
        'border-0 h-px',
        variant === 'default' ? 'bg-border' : 'bg-gold/40',
        className
      )}
    />
  );
}
```

- [ ] **Step 6: Commit**

```bash
git add frontend/src/components/ui/
git commit -m "feat: add Card, Badge, Input, StarRating, Divider UI components"
```

---

### Task 6: Toast, Modal, Skeleton Components

**Files:**
- Create: `frontend/src/components/ui/Toast.tsx`
- Create: `frontend/src/components/ui/ToastProvider.tsx`
- Create: `frontend/src/components/ui/Modal.tsx`
- Create: `frontend/src/components/ui/Skeleton.tsx`

- [ ] **Step 1: Create Toast.tsx**

```tsx
'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface ToastProps {
  message: string;
  visible: boolean;
  onClose: () => void;
  duration?: number;
}

export function Toast({ message, visible, onClose, duration = 4000 }: ToastProps) {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [visible, duration, onClose]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-white border border-border rounded-card shadow-card-hover px-4 py-3 max-w-sm"
        >
          <div className="w-1 h-8 bg-forest rounded-full shrink-0" />
          <p className="text-sm font-sans text-charcoal flex-1">{message}</p>
          <button onClick={onClose} className="text-muted hover:text-charcoal cursor-pointer p-1">
            <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Create Modal.tsx**

```tsx
'use client';

import { useEffect, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = ''; };
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-charcoal/50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="relative bg-white rounded-2xl shadow-card-hover max-w-lg w-full max-h-[85vh] overflow-y-auto"
          >
            {title && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                <h2 className="font-serif text-xl font-semibold text-charcoal">{title}</h2>
                <button onClick={onClose} className="text-muted hover:text-charcoal cursor-pointer p-1">
                  <X size={20} />
                </button>
              </div>
            )}
            <div className="p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 3: Create Skeleton.tsx**

```tsx
import { twMerge } from 'tailwind-merge';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return <div className={twMerge('skeleton rounded-lg', className)} />;
}

export function SkeletonProductCard() {
  return (
    <div className="bg-white border border-border rounded-card overflow-hidden">
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-10 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function SkeletonProductGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }, (_, i) => (
        <SkeletonProductCard key={i} />
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Create barrel export**

```tsx
// frontend/src/components/ui/index.ts
export { Button } from './Button';
export { Card } from './Card';
export { Badge } from './Badge';
export { Input } from './Input';
export { StarRating } from './StarRating';
export { Divider } from './Divider';
export { Toast } from './Toast';
export { Modal } from './Modal';
export { Skeleton, SkeletonProductCard, SkeletonProductGrid } from './Skeleton';
```

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/ui/
git commit -m "feat: add Toast, Modal, Skeleton UI components + barrel export"
```

---

### Task 7: Animation Utilities

**Files:**
- Create: `frontend/src/components/animations/ScrollReveal.tsx`
- Create: `frontend/src/components/animations/StaggerChildren.tsx`
- Create: `frontend/src/components/animations/FlyToCart.tsx`
- Create: `frontend/src/components/animations/index.ts`

- [ ] **Step 1: Create ScrollReveal.tsx**

```tsx
'use client';

import { type ReactNode } from 'react';
import { motion } from 'motion/react';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right';
}

const directionVariants = {
  up: { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } },
  left: { hidden: { opacity: 0, x: -60 }, visible: { opacity: 1, x: 0 } },
  right: { hidden: { opacity: 0, x: 60 }, visible: { opacity: 1, x: 0 } },
};

export function ScrollReveal({ children, className, delay = 0, direction = 'up' }: ScrollRevealProps) {
  const variants = directionVariants[direction];

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={variants}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
```

- [ ] **Step 2: Create StaggerChildren.tsx**

```tsx
'use client';

import { type ReactNode } from 'react';
import { motion } from 'motion/react';

interface StaggerChildrenProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}

const containerVariants = {
  hidden: {},
  visible: (staggerDelay: number) => ({
    transition: { staggerChildren: staggerDelay },
  }),
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

export function StaggerChildren({ children, className, staggerDelay = 0.04 }: StaggerChildrenProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      custom={staggerDelay}
      variants={containerVariants}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div variants={itemVariants} className={className}>
      {children}
    </motion.div>
  );
}
```

- [ ] **Step 3: Create FlyToCart.tsx**

A simplified version that pulses the cart icon rather than doing a complex flying animation (the flying effect requires DOM position tracking that's fragile across layouts):

```tsx
'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface CartAnimationContextType {
  triggerPulse: () => void;
  isPulsing: boolean;
}

const CartAnimationContext = createContext<CartAnimationContextType>({
  triggerPulse: () => {},
  isPulsing: false,
});

export function useCartAnimation() {
  return useContext(CartAnimationContext);
}

export function CartAnimationProvider({ children }: { children: ReactNode }) {
  const [isPulsing, setIsPulsing] = useState(false);

  const triggerPulse = useCallback(() => {
    setIsPulsing(true);
    setTimeout(() => setIsPulsing(false), 600);
  }, []);

  return (
    <CartAnimationContext.Provider value={{ triggerPulse, isPulsing }}>
      {children}
    </CartAnimationContext.Provider>
  );
}

export function CartIconAnimated({ count, className }: { count: number; className?: string }) {
  const { isPulsing } = useCartAnimation();

  return (
    <div className={`relative ${className || ''}`}>
      <motion.div animate={isPulsing ? { scale: [1, 1.15, 1] } : {}} transition={{ duration: 0.3 }}>
        {/* The actual icon is rendered by the parent (Header) */}
      </motion.div>
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute -top-2 -right-2 bg-gold text-white text-[10px] font-sans font-semibold min-w-[18px] h-[18px] rounded-full flex items-center justify-center"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
```

- [ ] **Step 4: Create new animations barrel export**

```tsx
// frontend/src/components/animations/index.ts
export { ScrollReveal } from './ScrollReveal';
export { StaggerChildren, StaggerItem } from './StaggerChildren';
export { CartAnimationProvider, useCartAnimation, CartIconAnimated } from './FlyToCart';
```

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/animations/
git commit -m "feat: add ScrollReveal, StaggerChildren, CartAnimation utilities"
```

---

### Task 8: ProductCard Component

**Files:**
- Create: `frontend/src/components/ui/ProductCard.tsx`

- [ ] **Step 1: Create ProductCard.tsx**

```tsx
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { StarRating } from './StarRating';
import { Badge } from './Badge';
import { Button } from './Button';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    comparePrice?: number | null;
    rating?: number;
    reviewCount?: number;
    category?: string;
    images?: { url: string }[];
    featured?: boolean;
  };
  onAddToCart?: (product: ProductCardProps['product']) => void;
  onToggleWishlist?: (productId: string) => void;
  isWishlisted?: boolean;
}

export function ProductCard({ product, onAddToCart, onToggleWishlist, isWishlisted = false }: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const imageUrl = product.images?.[0]?.url || '/placeholder-product.jpg';
  const discount = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

  return (
    <motion.div
      whileHover={{ y: -6, boxShadow: '0 12px 32px rgba(27,58,45,0.12)' }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="group bg-white border border-border rounded-card overflow-hidden"
    >
      {/* Image */}
      <Link href={`/products/${product.slug}`} className="block relative aspect-square overflow-hidden">
        <Image
          src={imgError ? '/placeholder-product.jpg' : imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-400 ease-out group-hover:scale-[1.04]"
          onError={() => setImgError(true)}
        />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.featured && <Badge variant="gold">Bestseller</Badge>}
          {discount > 0 && <Badge variant="destructive">{discount}% OFF</Badge>}
        </div>
        {/* Wishlist */}
        <button
          onClick={(e) => {
            e.preventDefault();
            onToggleWishlist?.(product.id);
          }}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 flex items-center justify-center cursor-pointer hover:bg-white transition-colors"
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart
            size={18}
            className={isWishlisted ? 'fill-gold text-gold' : 'text-stone'}
          />
        </button>
      </Link>

      {/* Info */}
      <div className="p-4">
        {product.category && (
          <p className="text-xs font-sans font-medium text-stone uppercase tracking-wider mb-1">
            {product.category}
          </p>
        )}
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-sans font-medium text-base text-charcoal line-clamp-2 hover:text-forest transition-colors">
            {product.name}
          </h3>
        </Link>
        {product.rating != null && (
          <div className="flex items-center gap-1.5 mt-1.5">
            <StarRating rating={product.rating} size={14} />
            {product.reviewCount != null && (
              <span className="text-xs text-stone">({product.reviewCount})</span>
            )}
          </div>
        )}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="font-sans font-semibold text-lg text-charcoal">
            &#8377;{product.price.toLocaleString('en-IN')}
          </span>
          {product.comparePrice && product.comparePrice > product.price && (
            <span className="text-sm text-muted line-through">
              &#8377;{product.comparePrice.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {/* Add to Bag — always visible on mobile, fade-in on desktop hover */}
        <div className="mt-3 lg:opacity-0 lg:translate-y-2 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 lg:transition-all lg:duration-200">
          <Button
            variant="secondary"
            size="sm"
            className="w-full border-gold text-gold-dark hover:bg-gold hover:text-white hover:border-gold"
            onClick={(e) => {
              e.preventDefault();
              onAddToCart?.(product);
            }}
          >
            Add to Bag
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
```

- [ ] **Step 2: Update barrel export**

Add to `frontend/src/components/ui/index.ts`:
```tsx
export { ProductCard } from './ProductCard';
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/ui/ProductCard.tsx frontend/src/components/ui/index.ts
git commit -m "feat: add ProductCard with hover lift, mobile-visible Add to Bag, wishlist heart"
```

---

## Phase 3: Layout Components (Header + Footer)

### Task 9: New Header

**Files:**
- Rewrite: `frontend/src/components/layout/Header.tsx`
- Create: `frontend/src/components/layout/MobileDrawer.tsx`
- Create: `frontend/src/components/layout/SearchOverlay.tsx`

- [ ] **Step 1: Read the current Header.tsx to understand existing hooks/imports**

Read `frontend/src/components/layout/Header.tsx` for cart context, auth context, and routing patterns.

- [ ] **Step 2: Create MobileDrawer.tsx**

Slide-in drawer from right for mobile nav. Uses Motion for animation. Contains full nav links, account links, and search bar at top. Forest green links, gold active indicator.

- [ ] **Step 3: Create SearchOverlay.tsx**

Full-width overlay below header. Large Montserrat 18px input. Shows recent searches, popular products with thumbnails. Zero-results state shows "No results for [query]" + concern browse links.

- [ ] **Step 4: Rewrite Header.tsx**

The new header must:
- Be sticky, white bg, subtle bottom border (`border-border`)
- Hide on scroll down, reveal on scroll up (use a `useScrollDirection` hook)
- Left: Saroni logo in Cormorant font-serif, forest color
- Center (desktop >= 1024px): Shop, Concerns, The Vaidya, Our Story with simple dropdowns
- Right: Search icon, Wishlist heart, Bag with gold count badge (CartIconAnimated), Account icon
- Mobile: Logo left, Bag + hamburger right
- Gold underline on active nav link (grows from center)
- All nav links use Montserrat 500, 14px
- Preserve existing cart context and auth context integrations

Key implementation detail — scroll direction hook:
```tsx
function useScrollDirection() {
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const current = window.scrollY;
      setHidden(current > lastScrollY.current && current > 64);
      lastScrollY.current = current;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return hidden;
}
```

Header wrapper:
```tsx
<header className={`sticky top-0 z-50 bg-white border-b border-border transition-transform duration-300 ${hidden ? '-translate-y-full' : 'translate-y-0'}`}>
```

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/layout/Header.tsx frontend/src/components/layout/MobileDrawer.tsx frontend/src/components/layout/SearchOverlay.tsx
git commit -m "feat: rewrite Header with Heritage Luxe nav, scroll hide, mobile drawer, search overlay"
```

---

### Task 10: New Footer

**Files:**
- Rewrite: `frontend/src/components/layout/Footer.tsx`

- [ ] **Step 1: Read current Footer.tsx for existing structure**

- [ ] **Step 2: Rewrite Footer.tsx**

Forest green (`bg-forest`) background, cream/ivory text. 4-column grid on desktop, stacked on mobile. Newsletter inline input + gold Subscribe. Bottom bar with gold dot separators. Social icons outlined, gold fill on hover. All links in Montserrat, headings in Cormorant.

Columns:
1. Saroni logo + brand description + social icons
2. Quick Links: Shop All, New Arrivals, Bestsellers
3. Wellness: AI Consultant, Skin Wisdom, Face Reading, Report Insights
4. Support: Contact, FAQs, Shipping, Returns, Track Order

Bottom bar: `© 2026 Saroni by EBNL VedaCeuticals · Privacy · Terms`

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/layout/Footer.tsx
git commit -m "feat: rewrite Footer with forest green Heritage Luxe design"
```

---

### Task 11: Update ClientLayout + Remove Old Animation Components

**Files:**
- Modify: `frontend/src/components/layout/ClientLayout.tsx`
- Delete: `frontend/src/components/animations/AIBackground.tsx`
- Delete: `frontend/src/components/animations/LoadingAnimations.tsx`
- Delete: `frontend/src/components/animations/CartAnimation.tsx`

- [ ] **Step 1: Read ClientLayout.tsx**

- [ ] **Step 2: Update ClientLayout to use new CartAnimationProvider**

Replace old cart animation import with new one from `@/components/animations`. Remove any FloatingOrbs/NeuralNetwork usage. Remove CookieConsent if it uses old styling (or restyle it). Keep WhatsAppChatWidget.

- [ ] **Step 3: Delete old animation files**

```bash
rm frontend/src/components/animations/AIBackground.tsx
rm frontend/src/components/animations/LoadingAnimations.tsx
rm frontend/src/components/animations/CartAnimation.tsx
```

- [ ] **Step 4: Search for remaining imports of deleted components**

Run: `grep -r "FloatingOrbs\|NeuralNetwork\|DNALoader\|PillLoader\|GradientMesh\|CursorGlow" frontend/src/ --include="*.tsx" --include="*.ts" -l`

Fix any remaining imports (they'll be in page files — replace with appropriate alternatives or remove).

- [ ] **Step 5: Commit**

```bash
git add -A frontend/src/components/
git commit -m "feat: update ClientLayout, remove old animation components (FloatingOrbs, NeuralNetwork, etc.)"
```

---

## Phase 4: Homepage

### Task 12: Homepage — Hero, Trust Strip, Shop by Concern

**Files:**
- Create: `frontend/src/components/sections/Hero.tsx`
- Create: `frontend/src/components/sections/TrustStrip.tsx`
- Create: `frontend/src/components/sections/ShopByConcern.tsx`

- [ ] **Step 1: Create Hero.tsx**

Full-width ivory bg, botanical overlay. Left: Cormorant 700 heading "Ancient Wisdom, Living Wellness", Montserrat subtext, two CTAs (gold primary "Explore Collection", outlined secondary "Meet Your Vaidya"). Right: hero image. Entrance: Motion spring stagger (stiffness 100, damping 15, 80ms stagger). Hero image scales 0.95→1 with rotation. Background botanical pattern drifts (CSS animation 30s).

- [ ] **Step 2: Create TrustStrip.tsx**

Narrow bar with 4 trust markers. Use Lucide icons (Shield, Award, Truck, Leaf). Cormorant italic text, gold icons. ScrollReveal entrance with gold line drawing from center.

- [ ] **Step 3: Create ShopByConcern.tsx**

Concern chips (Skin, Hair, Digestion, Immunity, Joint Care, Stress, Energy, All) as horizontal scrollable row. Each chip: forest bg when active, outlined when inactive. Clicking filters the product grid below. Uses existing product API. 4-col desktop / 2-col mobile grid of ProductCards. "View All Products" gold link. StaggerChildren animation on product cards.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/components/sections/
git commit -m "feat: add Hero, TrustStrip, ShopByConcern homepage sections"
```

---

### Task 13: Homepage — Vaidya Promo, Testimonials, Page Assembly

**Files:**
- Create: `frontend/src/components/sections/VaidyaPromo.tsx`
- Create: `frontend/src/components/sections/Testimonials.tsx`
- Rewrite: `frontend/src/app/page.tsx`

- [ ] **Step 1: Create VaidyaPromo.tsx**

Forest green bg, cream/gold text. Botanical pattern overlay. Cormorant 700 heading "Your Personal Vaidya". 4 cards in a row (2x2 mobile): Health Consultation, Skin Analysis, Face Reading, Medical Reports. Each card: semi-transparent white bg, Lucide icon in gold, title in Cormorant, description, "Try Now →" link. ScrollReveal with fan-out effect.

- [ ] **Step 2: Create Testimonials.tsx**

Ivory bg. Cormorant heading "Trusted by Thousands". 3 cards (carousel on mobile). Each: avatar circle, name, location, gold stars, Cormorant italic quote. Gold decorative quote mark. ScrollReveal with rotation slide-up.

For mobile carousel: use simple horizontal scroll-snap:
```tsx
<div className="flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide md:grid md:grid-cols-3 md:overflow-visible">
```

- [ ] **Step 3: Rewrite homepage page.tsx**

Replace entire content with:
```tsx
import { Hero } from '@/components/sections/Hero';
import { TrustStrip } from '@/components/sections/TrustStrip';
import { ShopByConcern } from '@/components/sections/ShopByConcern';
import { VaidyaPromo } from '@/components/sections/VaidyaPromo';
import { Testimonials } from '@/components/sections/Testimonials';

export default function HomePage() {
  return (
    <main>
      <Hero />
      <TrustStrip />
      <ShopByConcern />
      <VaidyaPromo />
      <Testimonials />
    </main>
  );
}
```

Remove all old imports (FloatingOrbs, NeuralNetwork, old product card rendering, old category icons with emojis, CartSuccessToast).

- [ ] **Step 4: Verify homepage builds**

Run: `cd frontend && npx next build 2>&1 | tail -30`
Expected: Build succeeds

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/sections/ frontend/src/app/page.tsx
git commit -m "feat: rebuild homepage with 6-section Heritage Luxe design"
```

---

## Phase 5: Product Pages

### Task 14: Product Listing Page

**Files:**
- Rewrite: `frontend/src/app/products/page.tsx`

- [ ] **Step 1: Read current products/page.tsx for API calls and state management**

- [ ] **Step 2: Rewrite product listing page**

Ivory background. Sidebar filters (240px desktop) + product grid. Mobile: horizontal filter chips + filter drawer button. Filter groups: Concern, Category, Price Range, Rating. Active filters as gold accent chips with × remove. Sort dropdown: Popularity, Price, Rating, Newest. 3-col desktop / 2-col mobile grid using ProductCard component. SkeletonProductGrid while loading. Empty state with botanical SVG + "No products found" + browse CTA. Pagination with gold active state.

Keep existing API integration (productsApi, categoriesApi). Replace old card rendering with ProductCard component. Replace old filter UI with new styling.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/app/products/page.tsx
git commit -m "feat: redesign product listing with Heritage Luxe filters and ProductCard grid"
```

---

### Task 15: Product Detail Page — Components

**Files:**
- Create: `frontend/src/components/product/ImageGallery.tsx`
- Create: `frontend/src/components/product/ProductInfo.tsx`
- Create: `frontend/src/components/product/ProductTabs.tsx`
- Create: `frontend/src/components/product/StickyAddToBar.tsx`
- Create: `frontend/src/components/product/PincodeCheck.tsx`
- Create: `frontend/src/components/product/FrequentlyBought.tsx`

- [ ] **Step 1: Create ImageGallery.tsx**

Large main image with CSS hover zoom (scale 1.1 in overflow:hidden). Thumbnail strip below with gold border on active. Mobile: horizontal swipeable gallery with touch support and dot indicators. Use state for selected image index.

- [ ] **Step 2: Create ProductInfo.tsx**

Right column content. Breadcrumb (Montserrat 13px, stone, gold dots). Name in Cormorant 600, 32px. Micro social proof. StarRating + review count link. Price block with EMI callout (if > ₹500). Key ingredients pills. Quantity selector. Full-width gold "Add to Bag" button with checkmark animation on click. Wishlist ghost button. PincodeCheck component below. Trust strip.

- [ ] **Step 3: Create ProductTabs.tsx**

Tab navigation: Description, Ingredients, How to Use, Reviews. Gold underline on active tab (animated with Motion layoutId). Tab content renders below. Reviews tab includes rating breakdown bars (gold fill), sort dropdown, review cards, "Write a Review" button.

- [ ] **Step 4: Create StickyAddToBar.tsx**

Mobile-only (lg:hidden). Fixed bottom bar that appears when original Add to Bag button scrolls out of viewport. Shows truncated product name + price + gold "Add to Bag" button. Uses IntersectionObserver on the main Add to Bag button to toggle visibility.

- [ ] **Step 5: Create PincodeCheck.tsx**

Input for 6-digit pincode + "Check" button. On valid pincode: shows delivery estimate in success green or "Not available" in destructive. Auto-fills city/state display. Simple fetch to a pincode API or mock.

- [ ] **Step 6: Create FrequentlyBought.tsx**

"Complete Your Routine" heading in Cormorant. 3 products with + signs between them. Bundle total price. "Add All to Bag" gold button. Takes a list of product IDs, fetches product data.

- [ ] **Step 7: Commit**

```bash
git add frontend/src/components/product/
git commit -m "feat: add product detail components — gallery, info, tabs, sticky bar, pincode, bundles"
```

---

### Task 16: Product Detail Page — Assembly

**Files:**
- Rewrite: `frontend/src/app/products/[slug]/page.tsx`

- [ ] **Step 1: Read current product detail page for API integration**

- [ ] **Step 2: Rewrite product detail page**

Two-column layout (55/45 desktop, stacked mobile). Left: ImageGallery. Right: ProductInfo. Below: ProductTabs. Below tabs: FrequentlyBought. Below: Related products horizontal scroll of 4 ProductCards. StickyAddToBar rendered at bottom. Keep existing API calls and cart/wishlist context.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/app/products/[slug]/page.tsx
git commit -m "feat: redesign product detail page with Heritage Luxe layout + Indian e-commerce UX"
```

---

## Phase 6: Cart + Checkout

### Task 17: Cart Page

**Files:**
- Create: `frontend/src/components/cart/CartItem.tsx`
- Create: `frontend/src/components/cart/OrderSummary.tsx`
- Rewrite: `frontend/src/app/cart/page.tsx`

- [ ] **Step 1: Create CartItem.tsx**

White card per item. 80x80 thumbnail, name (Montserrat 500), variant, quantity +/- selector (forest buttons, 44px targets), line price (Montserrat 600), remove × button (destructive on hover). Remove animation: Motion AnimatePresence with height collapse + fade.

- [ ] **Step 2: Create OrderSummary.tsx**

White card. Subtotal, shipping, expandable "Apply Coupon" section with Input + Button. Total in Montserrat 600, 24px. "Proceed to Checkout" gold button full width. Trust icons below. Used in both cart and checkout pages.

- [ ] **Step 3: Rewrite cart/page.tsx**

Desktop: 65/35 split (items + OrderSummary sidebar). Mobile: stacked, summary at bottom. Empty cart: botanical SVG + Cormorant heading + "Shop Now" gold button. Keep existing cart context/Zustand store.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/components/cart/ frontend/src/app/cart/page.tsx
git commit -m "feat: redesign cart page with Heritage Luxe styling and remove animations"
```

---

### Task 18: Checkout Page

**Files:**
- Create: `frontend/src/components/checkout/StepIndicator.tsx`
- Create: `frontend/src/components/checkout/AddressStep.tsx`
- Create: `frontend/src/components/checkout/PaymentStep.tsx`
- Rewrite: `frontend/src/app/checkout/page.tsx`
- Rewrite: `frontend/src/app/checkout/success/page.tsx`

- [ ] **Step 1: Create StepIndicator.tsx**

3 numbered circles connected by lines. Completed: gold fill + white check. Active: gold border + animated pulse ring. Upcoming: border-border, muted text. Step labels below circles.

- [ ] **Step 2: Create AddressStep.tsx**

Pincode field FIRST with auto-fill city/state. Then: Name, Phone, Email, Address Line 1, Address Line 2, City (disabled/auto), State (disabled/auto). Saved address radio cards for returning users. All fields use Input component. react-hook-form + zod validation.

- [ ] **Step 3: Create PaymentStep.tsx**

Payment options as large radio cards with icons: UPI, Credit/Debit Card, Wallets, COD (with handling fee note), Net Banking. Card form with input masks. "Place Order" gold button.

- [ ] **Step 4: Rewrite checkout/page.tsx**

Multi-step form with StepIndicator. Desktop: 60/40 split with persistent OrderSummary. Mobile: full width + collapsible summary. Navigate between steps with "Continue" buttons. Keep existing payment integration (Razorpay).

- [ ] **Step 5: Rewrite checkout/success/page.tsx**

Large checkmark SVG draw-on animation (Motion). "Order Confirmed!" Cormorant heading. Order number, delivery estimate, order summary card. Subtle gold particle drift. "Continue Shopping" + "Track Order" CTAs.

- [ ] **Step 6: Commit**

```bash
git add frontend/src/components/checkout/ frontend/src/app/checkout/
git commit -m "feat: redesign checkout with multi-step flow, pincode-first, Indian payment methods"
```

---

## Phase 7: AI Vaidya Suite

### Task 19: Shared AI Components

**Files:**
- Create: `frontend/src/components/ai/VaidyaBanner.tsx`
- Create: `frontend/src/components/ai/AIDisclaimer.tsx`
- Create: `frontend/src/components/ai/AIResultCard.tsx`
- Create: `frontend/src/components/ai/UploadArea.tsx`
- Create: `frontend/src/components/ai/ConcernGrid.tsx`
- Create: `frontend/src/components/ai/ChatInterface.tsx`

- [ ] **Step 1: Create VaidyaBanner.tsx**

Forest green banner with Cormorant heading + botanical pattern overlay. Takes `title` and optional `subtitle` props. Used at top of all AI pages.

- [ ] **Step 2: Create AIDisclaimer.tsx**

Single line: "This is not medical advice. Consult a qualified practitioner." Montserrat 400, 12px, muted color. Shown on EVERY AI response card.

- [ ] **Step 3: Create AIResultCard.tsx**

White card with warm border. Takes structured results (heading, interpretation, steps, products). Renders Cormorant heading, italic Ayurvedic interpretation in sage-tinted callout box, numbered steps, mini ProductCards for recommendations, AIDisclaimer at bottom.

- [ ] **Step 4: Create UploadArea.tsx**

Dashed border (2px dashed border-color), botanical icon center. Accepts file types prop. Drag-and-drop desktop, tap mobile. Gold progress bar during upload. Error state with retry. Shows uploaded image preview.

- [ ] **Step 5: Create ConcernGrid.tsx**

6 concern cards (3x2 desktop, 2x3 mobile): Skin, Hair, Digestion, Immunity, Stress, General Wellness. Each: Lucide botanical icon, concern name (Montserrat 500), forest bg, cream text. Gold border on hover/select. onClick handler.

- [ ] **Step 6: Create ChatInterface.tsx**

The core chat component. User messages right-aligned (sage green bubble). Vaidya responses left-aligned (white card, warm border, Cormorant italic for quotes). Typing indicator: 3 gold dots with sequential scale. Input bar at bottom: warm border text field + gold send button. Inline ProductCard mini-cards for recommendations. Error/timeout states. "Save Consultation" button.

Motion animations: user messages slide from right (200ms), vaidya messages fade from left with scale (300ms), typing dots sequential bounce.

- [ ] **Step 7: Commit**

```bash
git add frontend/src/components/ai/
git commit -m "feat: add shared AI Vaidya components — chat, upload, results, concerns, disclaimer"
```

---

### Task 20: AI Pages Redesign

**Files:**
- Rewrite: `frontend/src/app/ai-consultant/page.tsx`
- Rewrite: `frontend/src/app/skin-diagnosis/page.tsx`
- Rewrite: `frontend/src/app/face-reading/page.tsx`
- Rewrite: `frontend/src/app/medical-reports/page.tsx`

- [ ] **Step 1: Read all 4 current AI pages for existing API integration**

- [ ] **Step 2: Rewrite ai-consultant/page.tsx — "Your Personal Vaidya"**

VaidyaBanner with "What brings you here today?". ConcernGrid for initial selection. Free-text input below. On selection/submit: transitions to ChatInterface. Keep existing Anthropic the assistant toolchain API integration.

- [ ] **Step 3: Rewrite skin-diagnosis/page.tsx — "Skin Wisdom"**

VaidyaBanner "Skin Wisdom". UploadArea for photo. On upload: AIResultCard with radial clipPath reveal animation. Keep existing API.

- [ ] **Step 4: Rewrite face-reading/page.tsx — "Facial Wellness Reading"**

VaidyaBanner "Facial Wellness Reading". UploadArea. Results as editorial layout: facial zone SVG map + zone detail cards with gold glow on scroll. Keep existing API.

- [ ] **Step 5: Rewrite medical-reports/page.tsx — "Report Insights"**

VaidyaBanner "Report Insights". UploadArea (PDF + images). Results as structured cards with forest left accent bar + italic callout boxes. Keep existing API.

- [ ] **Step 6: Commit**

```bash
git add frontend/src/app/ai-consultant/ frontend/src/app/skin-diagnosis/ frontend/src/app/face-reading/ frontend/src/app/medical-reports/
git commit -m "feat: rebrand AI pages as Vaidya Suite with Heritage Luxe design"
```

---

## Phase 8: Auth + Account Pages

### Task 21: Auth Pages

**Files:**
- Rewrite: `frontend/src/app/auth/login/page.tsx`
- Rewrite: `frontend/src/app/auth/signup/page.tsx`
- Rewrite: `frontend/src/app/auth/forgot-password/page.tsx`

- [ ] **Step 1: Read current auth pages for Firebase integration**

- [ ] **Step 2: Rewrite login page**

Split layout: left 50% botanical image (hidden on mobile), right 50% form. "Welcome Back" Cormorant heading. Social login outlined buttons (Google, Facebook). Gold divider "or continue with email". Email + password Input fields. Gold "Sign In" button. Links: forgot password, create account. Preserve Firebase auth integration.

- [ ] **Step 3: Rewrite signup page**

"Begin Your Journey" heading. Name, Email, Phone, Password inputs. Terms checkbox. Gold "Create Account" button. "Already have an account?" link.

- [ ] **Step 4: Rewrite forgot-password page**

Simple email input + gold "Reset Password". Success state with checkmark.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/app/auth/
git commit -m "feat: redesign auth pages with split botanical layout"
```

---

### Task 22: Account Pages

**Files:**
- Create: `frontend/src/components/account/AccountSidebar.tsx`
- Create: `frontend/src/components/account/OrderTimeline.tsx`
- Rewrite: `frontend/src/app/account/page.tsx`
- Rewrite: `frontend/src/app/account/profile/page.tsx`
- Rewrite: `frontend/src/app/account/addresses/page.tsx`
- Rewrite: `frontend/src/app/orders/page.tsx`
- Rewrite: `frontend/src/app/orders/[id]/page.tsx`
- Rewrite: `frontend/src/app/wishlist/page.tsx`
- Rewrite: `frontend/src/app/returns/page.tsx`
- Rewrite: `frontend/src/app/support/page.tsx`

- [ ] **Step 1: Create AccountSidebar.tsx**

White card, warm border. Links: Profile, Addresses, Orders, Wishlist, Returns, Support. Gold left accent bar on active (using `usePathname()`). Avatar + name at top. Desktop: 240px sidebar. Mobile: horizontal tab bar.

- [ ] **Step 2: Create OrderTimeline.tsx**

Vertical timeline with gold dots on completed steps, forest line. Steps: Ordered → Confirmed → Shipped → Out for Delivery → Delivered. Takes current status and renders appropriate fill state.

- [ ] **Step 3: Rewrite all account pages**

Each page: AccountSidebar on left (desktop), content in white cards on ivory bg. Apply Heritage Luxe styling to all forms (Input component), tables (Montserrat, clean rows, status Badges), and empty states (botanical SVG).

Key pages:
- **Profile**: Edit form with Input components, gold "Save Changes" button
- **Addresses**: Address cards with edit/delete, pincode auto-fill, gold "Add New"
- **Orders**: Card view with status Badges (forest=delivered, gold=processing, muted=cancelled)
- **Order detail**: OrderTimeline, items list, "Need Help?" link
- **Wishlist**: ProductCard grid, "Move to Bag" per card, empty state
- **Returns**: Status badge list, step-by-step return request flow
- **Support**: Ticket list, "New Ticket" form

- [ ] **Step 4: Commit**

```bash
git add frontend/src/components/account/ frontend/src/app/account/ frontend/src/app/orders/ frontend/src/app/wishlist/ frontend/src/app/returns/ frontend/src/app/support/
git commit -m "feat: redesign account, orders, wishlist, returns, support pages"
```

---

## Phase 9: Admin Dashboard

### Task 23: Admin Layout + Sidebar

**Files:**
- Create: `frontend/src/components/layout/AdminSidebar.tsx`
- Rewrite: `frontend/src/app/admin/layout.tsx`

- [ ] **Step 1: Create AdminSidebar.tsx**

Forest bg, cream text. 240px width, collapses to 64px icons at < 1024px, hamburger at < 768px. Nav items: Dashboard, Products, Orders, Customers, Inventory, Categories, Returns, Support, Chat, Analytics, Settings. Each: Lucide icon + label. Gold left accent bar on active. Saroni logo at top. User avatar + role at bottom. Uses `usePathname()` for active state.

- [ ] **Step 2: Rewrite admin/layout.tsx**

Sidebar + top bar + content area layout. Top bar: white, breadcrumb left, search + notification bell (gold badge) + profile dropdown right. Content area: ivory bg, max-width container. Sidebar state management for collapse/expand.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/layout/AdminSidebar.tsx frontend/src/app/admin/layout.tsx
git commit -m "feat: add admin sidebar + layout with Heritage Luxe palette"
```

---

### Task 24: Admin Dashboard Home

**Files:**
- Rewrite: `frontend/src/app/admin/page.tsx`

- [ ] **Step 1: Rewrite admin dashboard**

4 stat cards (Revenue, Orders, Customers, AOV) with trend arrows. Revenue line chart. Recent orders table (5-10 rows, status Badges). Low stock alerts (amber border). AI Vaidya engagement card. All white cards on ivory bg, forest/gold chart palette.

For charts: use a lightweight chart solution (e.g., recharts if available, or canvas-based). Apply forest.DEFAULT, gold.DEFAULT, forest.light colors.

- [ ] **Step 2: Commit**

```bash
git add frontend/src/app/admin/page.tsx
git commit -m "feat: redesign admin dashboard with stat cards, charts, alerts"
```

---

### Task 25: Admin CRUD Pages

**Files:**
- Rewrite: `frontend/src/app/admin/products/page.tsx`
- Rewrite: `frontend/src/app/admin/products/new/page.tsx`
- Rewrite: `frontend/src/app/admin/products/[id]/page.tsx`
- Rewrite: `frontend/src/app/admin/orders/page.tsx`
- Rewrite: `frontend/src/app/admin/customers/page.tsx`
- Rewrite: `frontend/src/app/admin/analytics/page.tsx`
- Rewrite: `frontend/src/app/admin/categories/page.tsx`
- Rewrite: `frontend/src/app/admin/inventory/page.tsx`
- Rewrite: `frontend/src/app/admin/returns/page.tsx`
- Rewrite: `frontend/src/app/admin/support/page.tsx`
- Rewrite: `frontend/src/app/admin/chat/page.tsx`
- Rewrite: `frontend/src/app/admin/settings/page.tsx`

- [ ] **Step 1: Read all admin pages to understand existing API integrations**

- [ ] **Step 2: Restyle all admin pages**

Apply Heritage Luxe design tokens to all admin pages. This is primarily a styling pass — keep all existing functionality, API calls, and state management. Replace:
- Old button classes → Button component
- Old card classes → Card component
- Old input classes → Input component
- Old badge classes → Badge component
- Old table styling → clean Montserrat tables with forest/gold accents
- Old modal/toast usage → Modal/Toast components

For each admin page, the pattern is:
- White cards on ivory bg
- Tables: sortable headers, Montserrat text, status Badges, pagination
- Forms: Input component, labels above, blur validation, gold submit buttons
- Destructive actions: Modal confirmation with destructive Button

Analytics page additions:
- Chart palette: forest, gold, forest-light, forest-muted
- Add: LTV vs CAC bar chart, Repeat purchase rate line, AI Vaidya funnel, Concern-to-product paths
- All charts: tooltips, legends, "Export CSV" button

- [ ] **Step 3: Commit**

```bash
git add frontend/src/app/admin/
git commit -m "feat: redesign all admin pages with Heritage Luxe styling"
```

---

## Phase 10: Static Pages + Final Cleanup

### Task 26: Static/Info Pages

**Files:**
- Rewrite: `frontend/src/app/about/page.tsx`
- Restyle: `frontend/src/app/contact-us/page.tsx`
- Restyle: `frontend/src/app/faq/page.tsx`
- Restyle: `frontend/src/app/privacy/page.tsx`
- Restyle: `frontend/src/app/terms/page.tsx`
- Restyle: `frontend/src/app/returns-policy/page.tsx`
- Restyle: `frontend/src/app/shipping-info/page.tsx`
- Restyle: `frontend/src/app/track-order/page.tsx`
- Restyle: `frontend/src/app/categories/page.tsx`
- Restyle: `frontend/src/app/categories/[slug]/page.tsx`

- [ ] **Step 1: Rewrite about page**

This now receives the brand story (moved from homepage). "Rooted in Tradition" Cormorant heading. brand narrative. Heritage images. Gold dividers. Team/values section. ScrollReveal animations.

- [ ] **Step 2: Restyle remaining static pages**

Apply Heritage Luxe tokens: ivory bg, Cormorant headings, Montserrat body, forest/gold accents, Card components for content sections. Keep existing content, just update styling.

Categories pages: replace emoji icons with Lucide botanical icons, forest cards with cream text, gold hover borders.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/app/about/ frontend/src/app/contact-us/ frontend/src/app/faq/ frontend/src/app/privacy/ frontend/src/app/terms/ frontend/src/app/returns-policy/ frontend/src/app/shipping-info/ frontend/src/app/track-order/ frontend/src/app/categories/
git commit -m "feat: restyle static pages and categories with Heritage Luxe design"
```

---

### Task 27: Final Build Verification + Cleanup

**Files:**
- Various

- [ ] **Step 1: Full build check**

Run: `cd frontend && npx next build 2>&1`
Expected: Build succeeds with no errors. Fix any TypeScript or import errors.

- [ ] **Step 2: Search for remnants of old design**

Run these checks:
```bash
# Old color references
grep -r "primary-500\|secondary-500\|accent-500\|bg-primary\|text-primary\|bg-secondary" frontend/src/ --include="*.tsx" -l

# Old font references
grep -r "font-display\|Poppins\|Inter" frontend/src/ --include="*.tsx" --include="*.css" -l

# Old component references
grep -r "FloatingOrbs\|NeuralNetwork\|DNALoader\|PillLoader\|glass-nav\|gradient-text\|card-glass" frontend/src/ --include="*.tsx" --include="*.css" -l

# Emoji icons in UI (not in content/text)
grep -r "✨\|💚\|⚡\|☀️\|💪\|🩹\|🦴" frontend/src/ --include="*.tsx" -l
```

Fix any remaining old design references.

- [ ] **Step 3: Verify responsive breakpoints**

Run dev server and check at: 375px, 768px, 1024px, 1440px. Key pages to verify:
- Homepage (all sections)
- Product listing (filter sidebar collapses)
- Product detail (sticky bar appears on mobile)
- Header (hamburger on mobile, full nav on desktop)
- Admin (sidebar collapses)

- [ ] **Step 4: Final commit**

```bash
git add -A frontend/
git commit -m "fix: clean up remaining old design references, verify build"
```

---

## Summary

| Phase | Tasks | Description |
|-------|-------|-------------|
| 1 | 1-3 | Design tokens: Tailwind config, globals.css, fonts |
| 2 | 4-8 | Shared UI: Button, Card, Badge, Input, Toast, Modal, Skeleton, ProductCard, animations |
| 3 | 9-11 | Layout: Header, Footer, ClientLayout, remove old animations |
| 4 | 12-13 | Homepage: 6 sections |
| 5 | 14-16 | Products: listing + detail with Indian e-commerce UX |
| 6 | 17-18 | Cart + Checkout: multi-step, pincode-first, Indian payments |
| 7 | 19-20 | AI Vaidya Suite: shared components + 4 page redesigns |
| 8 | 21-22 | Auth + Account: all user-facing pages |
| 9 | 23-25 | Admin: sidebar, dashboard, all CRUD pages |
| 10 | 26-27 | Static pages + final cleanup |

**Total: 27 tasks across 10 phases. Each phase depends on the previous.**
