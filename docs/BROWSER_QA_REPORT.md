# Saroni Wellness — Browser QA Report (spec §17)

**Date:** 2026-12-03 · **Tool:** headless Chromium via agent-browser · **Stack:** frontend :3000 → backend :4000 (real HTTP, real database) · **Evidence:** 27 screenshots in `docs/qa/` (captured, not simulated)

## Real interactions performed

| Interaction | Result |
|---|---|
| **Admin login through the actual UI** (fill email/password, click Sign In) | ✅ redirected to `/admin`, full panel loads — the §1.4 "real browser verification" gate |
| Dashboard render after login (all modules: Orders, Shipments, Marketing & Promotions, Floating Video Ads, Asset Library…) | ✅ |
| Admin promotions / floating-video / products managers render with live session | ✅ |
| Storefront navigation across home / products / product detail / category / cart / checkout at 3 viewports | ✅ no horizontal overflow, layouts collapse correctly |

## Visual findings

| Page | Viewports inspected | Result |
|---|---|---|
| Homepage | 1440 / 768 / 390 | ✅ Editorial Luxury + Botanical Science identity intact: serif headline, layered botanical hero, collection pills, announcement bar, cookie consent, Zen AI widget |
| Products listing | 1440 / 768 / 390 | ✅ editorial hero, product count, search + filters, responsive |
| Product detail | 1440 / 768 / 390 | ✅ breadcrumbs, serif title, MRP strikethrough + savings badge, quantity stepper, stock status, Add to Bag / Buy Now |
| Category page | 1440 / 768 / 390 | ✅ category-specific artwork hero |
| Cart / Checkout | 1440 / 768 / 390 | ✅ render; checkout correctly requires login by design |
| Admin login | 1440 | ✅ branded form, eye toggle, remember-me |
| Admin dashboard | 1440 | ✅ **after defect fix below** — all KPI cards sane |

## Defect found and fixed during QA

**Dashboard revenue showed ₹999+ crore figures.** Root cause: `order.total` is a Prisma `Decimal` which stringifies — `orders.reduce((sum, o) => sum + (o.total || 0))` performed **string concatenation**, not arithmetic (5 occurrences in `admin.routes.js`: dashboard stats, customer totalSpent ×2, analytics totalRevenue). **Fix:** `parseFloat(o.total)` everywhere. **Re-verified:** `monthlyRevenue: 4394` for 6 known orders (999+199+999+199+999+999 = 4394 ✅), AOV ₹732 = 4394/6 ✅; dashboard screenshot re-captured showing correct figures.

## Known cosmetic notes (non-blocking)

- Revenue Trend x-axis month labels render with the server's locale; align to `Asia/Kolkata` if strict month naming is wanted in production.
- AI consultations counter is 0 with no Gemini key configured — honest empty state, not an error.
