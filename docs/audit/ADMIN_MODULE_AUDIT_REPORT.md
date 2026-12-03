# ADMIN MODULE AUDIT — 34 modules (2026-12-02)

Method: every admin page traced → API call → backend route → Prisma model. Statuses verified in code and in the live browser (login, dashboard, products, image-presentation editor, reviews, floating video).

| # | Module | Status | Evidence |
|---|---|---|---|
| 1 | Admin login | WORKING | login/me/forgot verified in browser + 5x restart matrix (see ADMIN_LOGIN_STABILITY_REPORT) |
| 2 | Dashboard | WORKING | /admin/dashboard/stats + recent-orders + low-stock, live data |
| 3 | Analytics | WORKING | overview/sales/top-products/categories endpoints + page |
| 4 | Products | WORKING | full CRUD + bulk + images + NEW image-presentation editor (Phase 5) |
| 5 | Product variants | NOT IMPLEMENTED | ProductVariant model exists (read-only include); no CRUD/UI |
| 6 | Categories | WORKING | full CRUD |
| 7 | Collections | NOT IMPLEMENTED | no model/route/UI |
| 8 | Inventory | WORKING | list/bulk-update (product-level stock) |
| 9 | Orders | WORKING | list + status updates + history |
| 10 | Order details | WORKING | detail + status PUT verified |
| 11 | Customers | WORKING | list/stats/detail/status |
| 12 | Customer addresses | PARTIAL | read-only display; no admin CRUD (user-side only) |
| 13 | Reviews | WORKING (NEW) | moderation pipeline added this pass: GET /admin/reviews + approve/reject/delete + /admin/reviews page. Previously permanently invisible (isApproved never set true) |
| 14 | Coupons | WORKING (NEW) | CRUD endpoints + Coupons panel in Promotions. Previously no way to create a coupon anywhere |
| 15 | Promotions | WORKING | campaigns CRUD ↔ storefront PromotionalSlot |
| 16 | Banners | PARTIAL | covered by Campaign placements; no dedicated banner manager |
| 17 | Homepage CMS | NOT IMPLEMENTED | homepage sections hardcoded in components; Design Studio themes/cards/sections only |
| 18 | Page builder | NOT IMPLEMENTED | backend exists (marketing.routes /pages) but no UI consumes it (dead code) |
| 19 | Media library | WORKING | Asset Library + revisions; slot upload degrades without Cloudinary |
| 20 | Cloudinary | BLOCKED | needs CLOUDINARY_* credentials (local fallback for product images exists) |
| 21 | Video advertisements | WORKING (EXTENDED) | campaign lifecycle status/frequency/autoplay/mute added this pass |
| 22 | AI assistant settings | NOT IMPLEMENTED | keys are env-only; widget branding hardcoded |
| 23 | AI configuration | PARTIAL | integration page card hardcoded "Configured" — real calls 503 without GEMINI_API_KEY (honest) |
| 24 | Ingredient management | NOT IMPLEMENTED | no model/UI |
| 25 | Journal management | NOT IMPLEMENTED | hardcoded TS array in frontend/src/lib/journal.ts |
| 26 | Shipping settings | BLOCKED | Shiprocket UI complete; all ops 503 without SHIPROCKET_* credentials |
| 27 | Payment settings | WORKING | AES-256-CBC encrypted credential store + test endpoint |
| 28 | Firebase settings | NOT IMPLEMENTED | env-only |
| 29 | User roles | NOT IMPLEMENTED | Role enum exists; no management UI |
| 30 | Permissions | NOT IMPLEMENTED | enforcement exists (2 maps); no editor; auth.middleware map missing 9 keys (latent trap — safe because admin routes use admin.middleware ADMIN:['*']) |
| 31 | Store settings | WORKING | 5-tab settings ↔ Setting model |
| 32 | Integrations | WORKING | status/toggle/primary persisted via integration-manager |
| 33 | Reports | NOT IMPLEMENTED | dashboard cards only |
| 34 | Audit logs | PARTIAL | written only for credential changes; no general viewer |

**Totals: 15 working · 6 partial · 0 broken · 11 not-implemented · 2 blocked.**

## Top fixable gaps remaining (documented, not fake-completed)
1. Product variant CRUD (model exists)
2. Role/permission management UI
3. Audit-log viewer + coverage of product/order mutations
4. Homepage CMS / journal storage in backend
5. Cloudinary-independent media slot fallback (slot upload hard-503s without creds)
6. AI integration card honesty (wire to actual key presence)
7. Page-builder backend: build UI or delete routes
