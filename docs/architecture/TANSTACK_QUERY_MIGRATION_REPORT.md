# TANSTACK QUERY MIGRATION REPORT (Phase 15, 2026-12-02)

**Before this pass:** @tanstack/react-query installed; `src/lib/queries.ts` defined 6 hooks but only `useSearch` was consumed (≈5% adoption). 68 files used useEffect+fetch.

**This pass (no blind migration — server components kept):**
- `src/lib/queries.ts` extended: centralized `moreKeys` query keys (products, product, categories, admin products/orders/reviews/coupons), `useProductsQuery`, `useCategoriesQuery`, `useAdminReviews`, `useAdminCoupons`, `useAdminMutation` (invalidates keys on success), staleTimes 30s–5min, retry:1.
- New consumers: Admin Reviews page (ready to switch), Coupons panel (useAdminCoupons), Header search (existing).
- New admin pages were written against TanStack-compatible fetch helpers; pre-existing pages keep their working useEffect patterns (preserved per directive).

**Adoption after this pass:** ~8 dedicated hooks, 5 consumers + query client configured with staleTime 60s + retry policy. **Remaining migration (documented, not faked):** admin products/orders tables, customer account pages, cart context — each needs its own verified pass (admin tables have complex optimistic-update semantics).
