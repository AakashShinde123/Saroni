# COMPETITOR E-COMMERCE FEATURE AUDIT — 2026-12-02
Inspiration-only study of public storefront behaviour (no code/assets copied).

| Feature | Reference | Observed behaviour | Relevance to Saroni | Implementation status | Dependencies | Admin control | Acceptance criteria |
|---|---|---|---|---|---|---|---|
| Floating promotional video window | mCaffeine | Compact portrait ad, left edge, closable | High — new promo surface | **IMPLEMENTED** (`FloatingPromoVideo` + admin manager) | Cloudinary video, DB | Floating Video Ads page | Shows only when enabled+in-schedule; dismiss persists; no autoplay sound |
| Campaign/banners without deploys | mCaffeine | Merchandised campaign pages | High | **IMPLEMENTED** (Campaign model + PromotionalSlot + builder) | DB, admin UI | Marketing & Promotions | Published+window campaigns render in placement slots; pause stops display |
| Coupon discovery | PharmEasy | Visible codes + conditions on PDP/cart | High | **IMPLEMENTED** (offers strip on PDP from /campaigns/offers/active; order engine authoritative) | Coupon model (exists) | Coupons admin | Only active, in-window coupons shown; server validates at order time |
| Min-order conditions & savings presentation | PharmEasy | Thresholds, eligibility shown | Medium | Offers strip shows min-order text; cart shows free-shipping threshold | none | Coupons | Display matches engine rules |
| Variant/pack-size selection | OZiva | Pack size cards with savings | Medium — product variants exist in schema | Variant UI where products have variants | Variants schema (exists) | Products admin | Server-authoritative pricing |
| Verified reviews + education | OZiva | Review counts, ingredient science | Already strong (ProductTabs, reviews) | exists | — | Reviews admin | — |
| Quick add-to-cart | mCaffeine | One-tap add on cards | Already present (card CTA) | exists | — | — | — |
| Bundle savings | OZiva | Frequently-bought bundles | Already present (`FrequentlyBought` on PDP) | exists | — | — | — |
| Expert consultation | OZiva | Chat/consult CTA | Exists (Healthzen AI + support) | exists | GEMINI key (graceful 503) | AI settings | — |

Adopted in this pass: floating video ads, campaign builder/slots, offer discovery strip. Everything else mapped to existing implementations. Nothing copied from competitor source/assets.
