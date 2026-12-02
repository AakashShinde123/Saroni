# TANSTACK QUERY ARCHITECTURE — Phase 14 (2026-12-02)

## Current state (honest)
`@tanstack/react-query@5.17` installed + `QueryClientProvider` mounted (`frontend/src/app/providers.tsx`, staleTime 60s) but **zero hooks used**; ~112 raw fetch/axios calls across client components. Classified NEEDS IMPROVEMENT — the migration was deliberately NOT executed blindly in this pass (spec rule: inspect and plan first; pages are `'use client'` with hand-rolled loading/error states that currently work).

## Adopted architecture (apply incrementally)
```
src/lib/query-client.ts        — shared QueryClient (staleTime 60s, gcTime 5m, retry 1 except 4xx)
src/lib/query-keys.ts          — key factories: ['products', filters], ['product', slug], ['categories'],
                                 ['cart'], ['orders', params], ['wishlist'], ['admin','orders',params],
                                 ['admin','analytics',period], ['design', type, id]
src/features/products/queries.ts  — useProducts(filters), useProduct(slug), useSearch(q)
src/features/cart/queries.ts      — useCart + useAddToCart (optimistic setQueryData)
src/features/orders/queries.ts    — useOrders, useOrder(id), usePlaceOrder (invalidates orders+products)
src/features/admin/queries.ts     — useAdminOrders, useAdminAnalytics (per-period keys)
```
## Rules (spec §16)
- Server-side authorization is never replaced by query caching; clear user-specific caches on logout (`queryClient.clear()` in AuthContext.logout + admin logout).
- Mutations invalidate precisely (product update → ['product',slug] + ['products'] + ['admin','orders']).
- Cart stays authoritative in localStorage until server cart endpoints are wired; then switch keys to server cart.
- Do not cache payment status as authoritative — always re-fetch before confirming UI.

## Migration plan (safe order)
1. Read-only public data: products/categories/PDP (zero risk, SSR-independent).
2. Admin list pages (token already centralized).
3. Cart/wishlist mutations with optimistic updates.
4. Delete dead provider OR complete migration — do not keep the half-state indefinitely.
