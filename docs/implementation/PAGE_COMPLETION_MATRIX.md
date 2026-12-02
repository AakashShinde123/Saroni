# Page Completion Matrix (Phase 7 audit)

Legend: ✅ complete · 🟡 complete with documented gap · ⚙️ functional, existing implementation (palette-harmonised, not Saroni-recomposed) · ➕ new route added by this project.

## Storefront

| Page | Route | Existing API | Sections | Status |
|---|---|---|---|---|
| Homepage | `/` | products, categories, reviews | Hero, TrustStrip, Collections, Bestsellers, Campaign, Ingredients, Science, NewArrivals, Journal, BrandStory, Reviews, Newsletter | ✅ Saroni composition on real data |
| Shop / all products | `/products` | products (+search), categories | Saroni hero, search, filters, sort, grid, pagination | ✅ (`?q=` support added) |
| Collections overview | `/categories` | categories | Saroni hero + organic collection tiles | ✅ restyled |
| Collection detail | `/categories/[slug]` | categories.getBySlug | Saroni hero + ProductCard grid | ✅ restyled |
| Product detail | `/products/[slug]` | products.getBySlug, reviews | gallery, buybox, tabs, bundle, related, sticky bar, pincode | ⚙️ + placeholder gallery fallback |
| Search | header SearchBox → `/products?q=` | products.search | live suggestions, results grid | ✅ |
| Deals / offers | — | — | No PRD/promotions data source | 🟡 not invented; discount pills appear wherever `mrp > price` |
| Recommendations | product page (bundle + related) | products list | FrequentlyBought, You May Also Like | ⚙️ |
| Cart | `/cart` | CartContext + cartApi | items, summary | ⚙️ |
| Checkout | `/checkout` | ordersApi, payments | address → payment → confirm | ⚙️ (untouched logic) |
| Order success | `/checkout/success` | — | confirmation | ⚙️ |
| Wishlist | `/wishlist` | wishlistApi | Saroni product grid | ✅ cards restyled |
| Account | `/account`, `/account/profile`, `/account/addresses` | usersApi | dashboard/profile/addresses | ⚙️ |
| Login / Register | `/auth/login`, `/auth/signup` | authApi | two-panel auth | ⚙️ |
| Forgot password | `/auth/forgot-password` | authApi | form | ⚙️ |
| Order history | `/orders` | ordersApi | list | ⚙️ |
| Order detail / tracking | `/orders/[id]`, `/track-order` | ordersApi | timeline | ⚙️ |
| Returns | `/returns`, `/returns/new` | returnsApi | list + request form | ⚙️ |
| Support | `/support`, `/support/new`, `/support/[id]` | supportApi | tickets | ⚙️ |

## Brand & information

| Page | Route | Status |
|---|---|---|
| About Saroni | `/about` | ✅ (pre-ported page now compiles; hero + values) |
| Our Science | `/science` | ➕ Saroni page (diagram panels) |
| Ingredients | `/ingredients` | ➕ Saroni field guide |
| Journal index / article | `/journal`, `/journal/[slug]` | ➕ Saroni editorial content (educational, no claims) |
| Contact | `/contact-us` | 🟡 posts to `/api/v1/contact` — **backend has no public contact route** (`support/contact` requires auth). Form shows error state; backend gap documented. |
| FAQ | `/faq` | ⚙️ |
| Shipping info | `/shipping-info` | ⚙️ |
| Returns policy | `/returns-policy` | ⚙️ |
| Privacy / Terms | `/privacy`, `/terms` | ⚙️ |

## AI experiences (Healthzen)

| Page | Route | Status |
|---|---|---|
| AI wellness consultant | `/ai-consultant` | ⚙️ chat via aiApi |
| Skin diagnosis | `/skin-diagnosis` | ⚙️ |
| Face reading | `/face-reading` | ⚙️ |
| Medical report insights | `/medical-reports` | ⚙️ |

Header/footer link into all four (mega menu with artwork); the AI pages themselves were left on their existing (palette-harmonised) implementation.

## Admin (existing functionality preserved; out of Saroni scope — Saroni brand reference has no admin)

| Page | Route | Status |
|---|---|---|
| Dashboard | `/admin` | ⚙️ |
| Products / new / edit | `/admin/products…` | ⚙️ (image manager = the correct place to attach packaging photos) |
| Categories | `/admin/categories` | ⚙️ |
| Inventory | `/admin/inventory` | ⚙️ |
| Orders | `/admin/orders` | ⚙️ |
| Customers | `/admin/customers` | ⚙️ |
| Returns | `/admin/returns` | ⚙️ |
| Support | `/admin/support` | ⚙️ |
| Analytics | `/admin/analytics` | ⚙️ |
| AI chat monitor | `/admin/chat` | ⚙️ |
| Settings (+credentials/integrations) | `/admin/settings…` | ⚙️ |
| Admin login / forgot | `/admin/login`, `/admin/forgot-password` | ⚙️ |

## Documented backend gaps (UI implemented honestly, no fake success)

1. **Public contact endpoint** — `/api/v1/contact` is not mounted in `backend/src/server.js`. Recommended: mount a public contact route (or make `support/contact` accept guest messages). Until then the contact form surfaces a clear error.
2. **Newsletter subscribers** — no model/endpoint. NewsletterForm posts to `support/contact` when authenticated and explains the alternative otherwise.
3. **Homepage reviews feed** — only per-product review fetching exists (`reviews/product/:id`); homepage shows real reviews when they exist, otherwise the designed empty state.
