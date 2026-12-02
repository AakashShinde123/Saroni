# DATABASE AUDIT — Phase 13 (updated 2026-12-02)

**DB:** PostgreSQL (Neon, pooler endpoint). ORM: Prisma 5.22. Main schema `schema.prisma` (~870 lines) + 6 auxiliary schema files.

## Entities — PASS
User(11-role enum, custom/denied permissions) · OAuthAccount · Session · OTP · MagicLink · Category(hierarchical) · Product(+Images,+Variants) · MediaAsset(+Revision) · DesignConfig(+Revision) · Address · CartItem · WishlistItem · Order(+Items,+StatusHistory) · Coupon · Review · AIConversation/Message · Notification · AuditLog · Setting · ReturnRequest/Item · SupportTicket/Message — plus financial/invoice, marketing/CMS, call-center, chatbot, medical (encrypted PHI) domains.

## Integrity — PASS with NEEDS IMPROVEMENT
- FKs with cascade (Order→Items/History, Address→Cascade on user delete); unique constraints on email/phone/slug/orderNumber/key.
- Transactions: `$transaction` used in bulk-product update, design publish, HIPAA middleware, **and now order create/cancel (fixed 2026-12-02)**.
- **Migration drift (OPEN):** `MediaAsset`, `MediaAssetRevision`, `DesignConfig`, `DesignRevision`, and this session's `User.resetToken*` exist via `db push` but not in migration files. Deploy path must run `prisma migrate deploy` or formalize with a baseline migration. No destructive migration was run; 2026-12-02 change was additive/nullable only.
- Auxiliary schema files (settings/financial/medical…) are not attached to any generator — treat as documentation until merged or removed.

## Data-flow verification (critical flows)
1. **Order flow — VERIFIED LIVE:** create → items → stock decrement (atomic guard) → coupon usage → cart clear, all inside one transaction; cancel restores stock in one transaction. Concurrent oversell is blocked (guarded updateMany). Test evidence: `docs/testing/TEST_EXECUTION_REPORT.md` (31/31).
2. **Product creation:** admin form → validation → DB → media association → publish → storefront (verified via admin products pages).
3. **Refunds:** provider refund ops exist for Razorpay; return lifecycle (request→approve→complete) verified as coded; provider-refund path requires configured gateway.
4. **Production checks:** backup procedures NOT CONFIGURED; connection pooling via Neon pooler (PASS); indexes present on high-traffic FKs; no orphaned records detected in live checks; credentials: DB URL is a real Neon secret in backend/.env (git-ignored, verified).

## Owner actions
1. Add `prisma migrate deploy` to deploy scripts (start.sh/nixpacks) after baselining migrations.
2. Configure Neon backups/branching before production launch.
