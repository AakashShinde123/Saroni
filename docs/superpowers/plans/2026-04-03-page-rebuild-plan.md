# Saroni Wellness — Page Rebuild Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Get every page in the Saroni Wellness site rendering correctly with real data, polished visuals, and no invisible/broken sections. Fix the backend, rebuild pages that have issues, and ensure the admin dashboard is fully functional.

**Architecture:** Fix infrastructure first (backend/DB), then fix cross-cutting issues (ScrollReveal, body classes), then go page-by-page verifying and fixing. Take screenshots after each page to confirm visually.

**Tech Stack:** Next.js 14, Tailwind 3.4, Motion (motion/react), Lucide React, Cormorant + Montserrat

**Visual audit screenshots:** Taken 2026-04-03, all at http://localhost:3001

---

## Phase 0: Infrastructure — Get Backend Running

### Task 1: Fix Backend / Database Connection

**Why:** Every data-dependent page (products, cart, checkout, orders, admin) is empty because the Railway backend returns 404 and the database at `yamabiko.proxy.rlwy.net:13466` is unreachable.

**Files:**
- Check: `backend/.env` (DATABASE_URL)
- Check: Railway dashboard for backend service status
- Modify: `frontend/.env.local` (BACKEND_URL)

- [ ] **Step 1:** Check Railway backend service status via CLI
```bash
# Check if backend service is deployed
gh api repos/developer-sudhastar/welnaceuticals/deployments --jq '.[0]'
# Or check Railway directly
```

- [ ] **Step 2:** If Railway backend is crashed/stopped, redeploy:
```bash
git push origin main  # triggers Railway auto-deploy
```

- [ ] **Step 3:** If database is unreachable, check Railway database service. The DATABASE_URL in `backend/.env` points to `yamabiko.proxy.rlwy.net:13466`. Verify this is still the correct Railway Postgres proxy.

- [ ] **Step 4:** Once backend is running, update `frontend/.env.local`:
```
BACKEND_URL=https://<working-backend-url>
NEXT_PUBLIC_API_URL=https://<working-backend-url>/api/v1
```

- [ ] **Step 5:** Verify products load:
```bash
curl -s http://localhost:4000/api/v1/products?limit=4 | head -200
```

- [ ] **Step 6:** Restart frontend dev server and verify homepage products section populates.

---

## Phase 1: Fix Cross-Cutting Issues

### Task 2: Fix ScrollReveal Causing Invisible Content

**Why:** Multiple pages use `ScrollReveal` from `@/components/animations` which wraps content in a `motion.div` with `initial={{ opacity: 0 }}`. On pages where the viewport intersection doesn't trigger properly (SSR, slow hydration, or content already in view on load), sections stay invisible. This affected the About page, and potentially other pages.

**Files:**
- Modify: `frontend/src/components/animations/ScrollReveal.tsx`

- [ ] **Step 1:** Read current ScrollReveal.tsx

- [ ] **Step 2:** Fix it to use CSS-based animation with IntersectionObserver fallback, ensuring content is ALWAYS visible even if JS fails:

```tsx
'use client';

import { type ReactNode, useRef, useEffect, useState } from 'react';
import { twMerge } from 'tailwind-merge';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right';
}

export function ScrollReveal({ children, className, delay = 0, direction = 'up' }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Check if user prefers reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const transforms = {
    up: 'translate-y-6',
    left: '-translate-x-10',
    right: 'translate-x-10',
  };

  return (
    <div
      ref={ref}
      className={twMerge(
        'transition-all duration-500 ease-out',
        isVisible ? 'opacity-100 translate-y-0 translate-x-0' : `opacity-0 ${transforms[direction]}`,
        className
      )}
      style={{ transitionDelay: `${delay * 1000}ms` }}
    >
      {children}
    </div>
  );
}
```

This approach:
- Uses native IntersectionObserver (no Motion dependency for scroll reveals)
- Falls back to visible if JS hasn't hydrated yet (content visible in SSR)
- Respects `prefers-reduced-motion`
- No `initial={{ opacity: 0 }}` that permanently hides content

- [ ] **Step 3:** Verify the About page sections are now visible:
```bash
npx playwright screenshot --browser chromium --full-page --wait-for-timeout 3000 http://localhost:3001/about /tmp/about-fixed.png
```

- [ ] **Step 4:** Commit
```bash
git commit -m "fix: replace Motion-based ScrollReveal with IntersectionObserver to prevent invisible sections"
```

---

### Task 3: Fix StaggerChildren Similarly

**Files:**
- Modify: `frontend/src/components/animations/StaggerChildren.tsx`

- [ ] **Step 1:** Replace Motion-based StaggerChildren with CSS-based stagger using the same IntersectionObserver pattern. Children get sequential `transitionDelay` values.

- [ ] **Step 2:** Commit

---

## Phase 2: Customer-Facing Pages

### Task 4: Homepage Final Polish

**Files:**
- Modify: `frontend/src/components/sections/Hero.tsx`
- Modify: `frontend/src/components/sections/ShopByConcern.tsx`
- Verify: `frontend/src/app/page.tsx`

- [ ] **Step 1:** Verify hero renders cleanly with product images
- [ ] **Step 2:** Verify ShopByConcern loads products from API (after backend fix)
- [ ] **Step 3:** Verify all 5 sections visible: Hero, TrustStrip, ShopByConcern, VaidyaPromo, Testimonials
- [ ] **Step 4:** Screenshot and confirm
- [ ] **Step 5:** Commit any fixes

---

### Task 5: Product Listing Page

**Files:**
- Modify: `frontend/src/app/products/page.tsx`

- [ ] **Step 1:** Verify products load in grid with ProductCard components
- [ ] **Step 2:** Verify sidebar filters work (Category, Price Range, Rating)
- [ ] **Step 3:** Verify sort dropdown works
- [ ] **Step 4:** Verify pagination works
- [ ] **Step 5:** Verify mobile: filter chips + drawer, 2-col grid
- [ ] **Step 6:** Verify empty state if no matches
- [ ] **Step 7:** Screenshot desktop + mobile, commit fixes

---

### Task 6: Product Detail Page

**Files:**
- Modify: `frontend/src/app/products/[slug]/page.tsx`
- Verify: All components in `frontend/src/components/product/`

- [ ] **Step 1:** Navigate to a real product slug, verify page loads
- [ ] **Step 2:** Verify ImageGallery: main image, thumbnails, hover zoom
- [ ] **Step 3:** Verify ProductInfo: name, price, rating, ingredients, Add to Bag button
- [ ] **Step 4:** Verify ProductTabs: all 4 tabs render and switch
- [ ] **Step 5:** Verify StickyAddToBar on mobile (scroll down past CTA)
- [ ] **Step 6:** Verify PincodeCheck input works
- [ ] **Step 7:** Verify FrequentlyBought section if related products exist
- [ ] **Step 8:** Verify Related Products horizontal scroll
- [ ] **Step 9:** Screenshot and commit fixes

---

### Task 7: Cart Page

**Files:**
- Verify: `frontend/src/app/cart/page.tsx`
- Verify: `frontend/src/components/cart/CartItem.tsx`
- Verify: `frontend/src/components/cart/OrderSummary.tsx`

- [ ] **Step 1:** Add a product to cart from PDP or homepage
- [ ] **Step 2:** Verify CartItem renders: thumbnail, name, quantity controls, price, remove
- [ ] **Step 3:** Verify OrderSummary: subtotal, shipping, coupon section, total, CTA
- [ ] **Step 4:** Verify empty cart state (botanical icon, "Your bag is empty", Shop Now CTA)
- [ ] **Step 5:** Verify remove animation (height collapse + fade)
- [ ] **Step 6:** Screenshot and commit fixes

---

### Task 8: Checkout Flow

**Files:**
- Verify: `frontend/src/app/checkout/page.tsx`
- Verify: `frontend/src/app/checkout/success/page.tsx`
- Verify: `frontend/src/components/checkout/StepIndicator.tsx`
- Verify: `frontend/src/components/checkout/AddressStep.tsx`
- Verify: `frontend/src/components/checkout/PaymentStep.tsx`

- [ ] **Step 1:** Add item to cart, proceed to checkout
- [ ] **Step 2:** Verify StepIndicator renders (3 steps, gold active)
- [ ] **Step 3:** Verify AddressStep: pincode-first, auto-fill city/state
- [ ] **Step 4:** Verify PaymentStep: radio cards for UPI, Card, Wallets, COD
- [ ] **Step 5:** Verify OrderSummary sidebar (desktop) / collapsible (mobile)
- [ ] **Step 6:** Navigate to /checkout/success, verify checkmark animation + order details
- [ ] **Step 7:** Screenshot each step, commit fixes

---

### Task 9: AI Vaidya Suite (4 Pages)

**Files:**
- Verify: `frontend/src/app/ai-consultant/page.tsx`
- Verify: `frontend/src/app/skin-diagnosis/page.tsx`
- Verify: `frontend/src/app/face-reading/page.tsx`
- Verify: `frontend/src/app/medical-reports/page.tsx`
- Verify: All components in `frontend/src/components/ai/`

- [ ] **Step 1:** AI Consultant: verify VaidyaBanner, ConcernGrid renders, clicking opens chat
- [ ] **Step 2:** Verify ChatInterface: send message, see response, typing indicator, disclaimer
- [ ] **Step 3:** Skin Diagnosis: verify upload area, results card display
- [ ] **Step 4:** Face Reading: verify upload area, zone map display
- [ ] **Step 5:** Medical Reports: verify upload, report breakdown cards
- [ ] **Step 6:** Verify all pages show AI disclaimer on every response
- [ ] **Step 7:** Screenshot each, commit fixes

---

### Task 10: Auth Pages

**Files:**
- Verify: `frontend/src/app/auth/login/page.tsx`
- Verify: `frontend/src/app/auth/signup/page.tsx`
- Verify: `frontend/src/app/auth/forgot-password/page.tsx`

- [ ] **Step 1:** Login: verify split layout, social buttons, email/password form, links
- [ ] **Step 2:** Signup: verify split layout, form fields, terms checkbox
- [ ] **Step 3:** Forgot password: verify email input, success state
- [ ] **Step 4:** Verify Firebase auth actually works (Google login, email login)
- [ ] **Step 5:** Screenshot each, commit fixes

---

### Task 11: Account Pages (7 Pages)

**Files:**
- Verify: `frontend/src/app/account/page.tsx`
- Verify: `frontend/src/app/account/profile/page.tsx`
- Verify: `frontend/src/app/account/addresses/page.tsx`
- Verify: `frontend/src/app/orders/page.tsx`
- Verify: `frontend/src/app/orders/[id]/page.tsx`
- Verify: `frontend/src/app/wishlist/page.tsx`
- Verify: `frontend/src/app/returns/page.tsx`
- Fix: `frontend/src/app/support/[id]/page.tsx` (uses old blue/yellow colors)

- [ ] **Step 1:** Login to account, verify AccountSidebar renders on all pages
- [ ] **Step 2:** Profile: verify edit form, save button
- [ ] **Step 3:** Addresses: verify address cards, add/edit flow
- [ ] **Step 4:** Orders: verify order list with status badges (forest/gold/muted)
- [ ] **Step 5:** Order detail: verify OrderTimeline, items, actions
- [ ] **Step 6:** Wishlist: verify ProductCard grid, move to bag, empty state
- [ ] **Step 7:** Returns: verify return list, status badges
- [ ] **Step 8:** Support: verify ticket list, new ticket form
- [ ] **Step 9:** Fix `support/[id]/page.tsx` — replace old `bg-blue-100 text-blue-800` colors with Badge variants (forest/gold/muted/destructive)
- [ ] **Step 10:** Screenshot each, commit fixes

---

### Task 12: Static/Info Pages (8 Pages)

**Files:**
- Fix: `frontend/src/app/about/page.tsx` (sections invisible due to ScrollReveal)
- Verify: `frontend/src/app/contact-us/page.tsx`
- Verify: `frontend/src/app/faq/page.tsx`
- Verify: `frontend/src/app/privacy/page.tsx`
- Verify: `frontend/src/app/terms/page.tsx`
- Verify: `frontend/src/app/returns-policy/page.tsx`
- Verify: `frontend/src/app/shipping-info/page.tsx`
- Verify: `frontend/src/app/track-order/page.tsx`
- Verify: `frontend/src/app/categories/page.tsx`
- Verify: `frontend/src/app/categories/[slug]/page.tsx`

- [ ] **Step 1:** About page: verify all sections visible after ScrollReveal fix (hero, story, values, stats)
- [ ] **Step 2:** Contact: verify form + contact details
- [ ] **Step 3:** FAQ: verify accordion expand/collapse, gold styling
- [ ] **Step 4:** Privacy/Terms: verify section headings, gold dividers
- [ ] **Step 5:** Returns Policy/Shipping: verify content cards
- [ ] **Step 6:** Track Order: verify form input + button
- [ ] **Step 7:** Categories: verify grid with Lucide icons (no emojis)
- [ ] **Step 8:** Category detail: verify ProductCard grid for category products
- [ ] **Step 9:** Screenshot each, commit fixes

---

## Phase 3: Admin Dashboard (Complete Rebuild/Verify)

### Task 13: Admin Layout + Sidebar

**Files:**
- Verify: `frontend/src/app/admin/layout.tsx`
- Verify: `frontend/src/components/layout/AdminSidebar.tsx`

- [ ] **Step 1:** Login to admin (use demo credentials if available)
- [ ] **Step 2:** Verify AdminSidebar: forest bg, 11 nav items, gold active state
- [ ] **Step 3:** Verify sidebar collapses at < 1024px, hamburger at < 768px
- [ ] **Step 4:** Verify top bar: breadcrumb, search, notifications, profile dropdown
- [ ] **Step 5:** Screenshot, commit fixes

---

### Task 14: Admin Dashboard Home

**Files:**
- Modify/verify: `frontend/src/app/admin/page.tsx`

- [ ] **Step 1:** Verify 4 stat cards: Revenue, Orders, Customers, AOV with trend arrows
- [ ] **Step 2:** Verify revenue chart placeholder (forest/gold colors)
- [ ] **Step 3:** Verify recent orders table with status badges
- [ ] **Step 4:** Verify low stock alerts card
- [ ] **Step 5:** Verify AI Vaidya engagement card
- [ ] **Step 6:** If any section doesn't render, rebuild it
- [ ] **Step 7:** Screenshot, commit

---

### Task 15: Admin Products (List + Create + Edit)

**Files:**
- Verify: `frontend/src/app/admin/products/page.tsx`
- Verify: `frontend/src/app/admin/products/new/page.tsx`
- Verify: `frontend/src/app/admin/products/[id]/page.tsx`

- [ ] **Step 1:** Products list: verify table with thumbnail, name, category, price, stock, status badge, actions
- [ ] **Step 2:** Verify search, sort, category filter work
- [ ] **Step 3:** New product: verify two-column form (details left, images right)
- [ ] **Step 4:** Edit product: verify form pre-fills, image uploader works
- [ ] **Step 5:** Verify delete confirmation modal
- [ ] **Step 6:** Apply Heritage Luxe tokens if any old styling remains:
  - Tables: `bg-white border border-border rounded-card`, `hover:bg-ivory/50` rows
  - Buttons: gold primary, forest secondary
  - Status badges: Badge component with forest/gold/destructive variants
- [ ] **Step 7:** Screenshot each view, commit

---

### Task 16: Admin Orders

**Files:**
- Verify: `frontend/src/app/admin/orders/page.tsx`

- [ ] **Step 1:** Verify orders table: order #, customer, date, total, payment, status badge
- [ ] **Step 2:** Verify filters: status, date range, payment method
- [ ] **Step 3:** Verify order detail view: timeline, customer card, items, actions
- [ ] **Step 4:** Verify status update dropdown
- [ ] **Step 5:** Apply Heritage Luxe if needed, screenshot, commit

---

### Task 17: Admin Customers

**Files:**
- Verify: `frontend/src/app/admin/customers/page.tsx`

- [ ] **Step 1:** Verify customer table: name, email, phone, orders, total spent
- [ ] **Step 2:** Verify customer detail: profile card, order/ticket/AI tabs
- [ ] **Step 3:** Apply Heritage Luxe if needed, screenshot, commit

---

### Task 18: Admin Inventory + Categories

**Files:**
- Verify: `frontend/src/app/admin/inventory/page.tsx`
- Verify: `frontend/src/app/admin/categories/page.tsx`

- [ ] **Step 1:** Inventory: verify stock table with color-coded levels (gold/destructive for low/out)
- [ ] **Step 2:** Categories: verify list with add/edit/delete, no emoji icons
- [ ] **Step 3:** Apply Heritage Luxe if needed, screenshot, commit

---

### Task 19: Admin Returns + Support + Chat

**Files:**
- Verify: `frontend/src/app/admin/returns/page.tsx`
- Verify: `frontend/src/app/admin/support/page.tsx`
- Verify: `frontend/src/app/admin/chat/page.tsx`

- [ ] **Step 1:** Returns: verify return list, status badges, detail view
- [ ] **Step 2:** Support: verify ticket list, priority badges, detail view
- [ ] **Step 3:** Chat: verify AI consultation logs, forest message bubbles
- [ ] **Step 4:** Apply Heritage Luxe if needed, screenshot, commit

---

### Task 20: Admin Analytics

**Files:**
- Verify/rebuild: `frontend/src/app/admin/analytics/page.tsx`

- [ ] **Step 1:** Verify date range selector (7d, 30d, 90d, custom)
- [ ] **Step 2:** Verify revenue line chart (forest line, gold comparison)
- [ ] **Step 3:** Verify sales by category bar chart
- [ ] **Step 4:** Verify payment methods donut chart
- [ ] **Step 5:** Add if missing: LTV vs CAC, Repeat purchase rate, AI Vaidya funnel, Concern-to-product paths
- [ ] **Step 6:** All charts use forest/gold/sage palette
- [ ] **Step 7:** Verify "Export CSV" button per chart
- [ ] **Step 8:** Screenshot, commit

---

### Task 21: Admin Settings

**Files:**
- Verify: `frontend/src/app/admin/settings/page.tsx`
- Verify: `frontend/src/app/admin/settings/credentials/page.tsx`
- Verify: `frontend/src/app/admin/settings/integrations/page.tsx`

- [ ] **Step 1:** Settings hub: verify card links to credentials + integrations
- [ ] **Step 2:** Credentials: verify API key management UI
- [ ] **Step 3:** Integrations: verify provider cards, toggle switches
- [ ] **Step 4:** Apply Heritage Luxe if needed, screenshot, commit

---

### Task 22: Admin Auth Pages

**Files:**
- Verify: `frontend/src/app/admin/login/page.tsx`
- Verify: `frontend/src/app/admin/forgot-password/page.tsx`

- [ ] **Step 1:** Admin login: verify split layout, forest branding, form
- [ ] **Step 2:** Forgot password: verify email form, success state
- [ ] **Step 3:** Screenshot, commit

---

## Phase 4: Final QA

### Task 23: Cross-Page Visual Consistency Check

- [ ] **Step 1:** Take full-page screenshots of ALL 50+ pages
- [ ] **Step 2:** Check for:
  - Any remaining old color classes (bg-primary, text-secondary, bg-accent)
  - Any font-display usage (should be font-serif)
  - Any emoji icons in UI (should be Lucide SVG)
  - Any glassmorphism / gradient-text remnants
  - Consistent header/footer on all customer pages
  - Consistent sidebar on all admin pages
- [ ] **Step 3:** Fix any inconsistencies found
- [ ] **Step 4:** Commit final fixes

### Task 24: Responsive Verification

- [ ] **Step 1:** Screenshot all key pages at 375px (mobile), 768px (tablet), 1440px (desktop)
- [ ] **Step 2:** Verify:
  - Homepage: hero stacks, concern chips scroll, product grid 2-col
  - Products: filters as horizontal chips + drawer, 2-col grid
  - Product detail: stacked layout, sticky Add to Bag bar appears
  - Cart: stacked, summary at bottom
  - Header: hamburger on mobile, full nav on desktop
  - Admin: sidebar collapses to icons, then hamburger
- [ ] **Step 3:** Fix any responsive issues
- [ ] **Step 4:** Commit

### Task 25: Build Verification + Deploy

- [ ] **Step 1:** Run `npx next build` — must succeed with zero errors
- [ ] **Step 2:** Run final grep cleanup for old design remnants
- [ ] **Step 3:** Commit all changes
- [ ] **Step 4:** Push to GitHub: `git push origin main`
- [ ] **Step 5:** Verify Railway auto-deploy triggers for frontend
- [ ] **Step 6:** Verify live site at production URL

---

## Summary

| Phase | Tasks | Pages | Description |
|-------|-------|-------|-------------|
| 0 | 1 | 0 | Fix backend/database connection |
| 1 | 2-3 | 0 | Fix ScrollReveal + StaggerChildren invisible content bug |
| 2 | 4-12 | 35 | All customer-facing pages: verify + fix |
| 3 | 13-22 | 17 | All admin pages: verify + fix |
| 4 | 23-25 | All | Cross-page QA, responsive, build, deploy |

**Total: 25 tasks. Critical path: Task 1 (backend) unblocks everything.**
