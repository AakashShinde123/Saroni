# PERFORMANCE & SEO AUDIT — Phase 19 (2026-12-02)

## Backend — PASS (mostly)
compression ✓; trust-proxy ✓; list endpoints paginated (products, admin products/orders) ✓; dashboard feeds capped take:10 ✓; N+1 controlled via include/_count ✓. OPEN: dashboard revenue loads monthly orders into memory (aggregate recommended); no cache layer (Redis declared, unused); no cron jobs.

## Frontend — NEEDS IMPROVEMENT
1. `next.config.js` `images.unoptimized: true` → next/image does zero resizing/format work. Re-enable with remotePatterns (allowlist already present) once CDN of choice confirmed; until then keep unoptimized to avoid runtime errors — flagged, not changed blindly.
2. ~20 raw `<img>` tags vs 7 next/image usages (PDP gallery is the biggest).
3. Zero `next/dynamic` code splitting — AI chat, face-reading, Firebase, Razorpay ship in main bundles.
4. Self-hosted variable fonts via @fontsource ✓ (no render-blocking Google Fonts).
5. Skeleton/product-grid mismatch fixed this session (grid now matches /products).

## SEO — NEEDS IMPROVEMENT
Present: root metadata + OpenGraph (`layout.tsx:11-33`), metadata on about/science/ingredients/journal, robots.txt with sensible disallows, heading hierarchy, alt text. Missing (recommended next steps, low risk):
- `app/sitemap.ts` (generate from products/categories APIs)
- `generateMetadata` for PDP/category routes (titles/descriptions from product data)
- Product + Organization JSON-LD structured data
- Canonical URLs per page
Lighthouse was not runnable headless in this environment — do not treat as verified; the items above are static-analysis findings.

## Quick wins (implementation order)
sitemap.ts → PDP generateMetadata → JSON-LD → dynamic-import AI widgets → re-enable image optimization → backend aggregate for dashboard revenue.
