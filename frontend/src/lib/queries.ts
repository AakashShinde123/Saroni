'use client';

/**
 * TanStack Query architecture (spec PART 17 — implemented 2026-12-02).
 * Central query-key factories + reusable hooks. The QueryClient is configured
 * in src/app/providers.tsx (staleTime 60s, retry 1). Cache is isolated on
 * logout via queryClient.clear() in AuthContext.
 */
import { useQuery, useMutation, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import { productsApi, categoriesApi, ordersApi } from '@/lib/api';

/**
 * Loose storefront product shape returned by GET /api/v1/products. The API
 * serializes the full Prisma product row (with images/relations), so this is
 * intentionally indexable-but-flexible instead of a strict interface.
 */
export type StoreProduct = { id?: string; slug?: string; name?: string; price?: number; mrp?: number } & Record<string, any>;

// ---------- Query-key factories ----------
export const queryKeys = {
  products: (filters: Record<string, unknown> = {}) => ['products', filters] as const,
  product: (slug: string) => ['product', slug] as const,
  search: (q: string) => ['search', q] as const,
  categories: () => ['categories'] as const,
  category: (slug: string) => ['category', slug] as const,
  orders: (params: Record<string, unknown> = {}) => ['orders', params] as const,
  order: (id: string) => ['order', id] as const,
  shipment: (orderId: string) => ['shipment', orderId] as const,
  adminOrders: (params: Record<string, unknown> = {}) => ['admin', 'orders', params] as const,
  adminAnalytics: (period: string) => ['admin', 'analytics', period] as const,
};

// ---------- Stale-time policy ----------
const STALE = { realtime: 0, short: 30_000, standard: 60_000, long: 5 * 60_000 } as const;

// ---------- Public catalog ----------
export function useProducts(filters: Record<string, unknown>, enabled = true): UseQueryResult<any> {
  return useQuery({
    queryKey: moreKeys.products(filters),
    queryFn: () => productsApi.getAll(filters as never).then((r: any) => r.data),
    enabled,
    staleTime: STALE.standard,
  });
}

export function useProduct(slug: string, enabled = true): UseQueryResult<any> {
  return useQuery({
    queryKey: moreKeys.product(slug),
    queryFn: () => productsApi.getBySlug(slug).then((r: any) => r.data),
    enabled: enabled && Boolean(slug),
    staleTime: STALE.standard,
    retry: 1,
  });
}

export function useSearch(q: string, enabled = true): UseQueryResult<any> {
  return useQuery({
    queryKey: queryKeys.search(q),
    queryFn: () => productsApi.search(q).then((r: any) => r.data),
    enabled: enabled && Boolean(q.trim()),
    staleTime: STALE.short,
  });
}

export function useCategories(enabled = true): UseQueryResult<any> {
  return useQuery({
    queryKey: moreKeys.categories(),
    queryFn: () => categoriesApi.getAll().then((r: any) => r.data),
    enabled,
    staleTime: STALE.long,
  });
}

// ---------- Orders (customer) ----------
export function useOrders(params: Record<string, unknown> = {}, enabled = true): UseQueryResult<any> {
  return useQuery({
    queryKey: queryKeys.orders(params),
    queryFn: () => ordersApi.getAll().then((r: any) => r.data),
    enabled,
    staleTime: STALE.short,
  });
}

// ---------- Mutations with precise invalidation ----------
export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, reason }: { orderId: string; reason?: string }) => ordersApi.cancel(orderId, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders'] });
      qc.invalidateQueries({ queryKey: ['products'] }); // stock changed
    },
  });
}

/* ── Master-refinement additions (Phase 15): catalog + admin queries ──
   Centralized query keys + stale times. Existing server components keep
   their fetch paths; these hooks serve client flows (listing filters,
   admin tables, coupons/reviews moderation). */

const moreKeys = {
  products: (params?: Record<string, unknown>) => ['products', params ?? {}] as const,
  product: (slug: string) => ['product', slug] as const,
  categories: () => ['categories'] as const,
  adminProducts: (params?: Record<string, unknown>) => ['admin', 'products', params ?? {}] as const,
  adminOrders: (params?: Record<string, unknown>) => ['admin', 'orders', params ?? {}] as const,
  adminReviews: (status: string) => ['admin', 'reviews', status] as const,
  adminCoupons: () => ['admin', 'coupons'] as const,
};

async function apiGet<T>(url: string): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
  const res = await fetch(url, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined);
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

export function useProductsQuery(params: Record<string, unknown> = {}, enabled = true) {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, String(v)]),
  ).toString();
  return useQuery({
    queryKey: moreKeys.products(params),
    queryFn: () => apiGet<{ products: StoreProduct[] }>(`/api/v1/products${qs ? `?${qs}` : ''}`),
    enabled,
    staleTime: 60_000,
    retry: 1,
  });
}

export function useCategoriesQuery(enabled = true) {
  return useQuery({
    queryKey: moreKeys.categories(),
    queryFn: () => apiGet<{ categories: unknown[] }>('/api/v1/categories'),
    staleTime: 300_000,
    retry: 1,
    enabled,
  });
}

export function useAdminReviews(status: string, enabled = true) {
  return useQuery({
    queryKey: moreKeys.adminReviews(status),
    queryFn: () => apiGet<{ reviews: unknown[]; total: number }>(`/api/v1/admin/reviews?status=${status}&limit=50`),
    staleTime: 30_000,
    retry: 1,
    enabled,
  });
}

export function useAdminCoupons(enabled = true) {
  return useQuery({
    queryKey: moreKeys.adminCoupons(),
    queryFn: () => apiGet<{ coupons: unknown[] }>('/api/v1/admin/coupons'),
    staleTime: 30_000,
    retry: 1,
    enabled,
  });
}

/** Generic admin mutation with cache invalidation + toast-free feedback. */
export function useAdminMutation<TVars, TData>(fn: (vars: TVars) => Promise<TData>, keysToInvalidate: readonly unknown[][]) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => keysToInvalidate.forEach((k) => qc.invalidateQueries({ queryKey: k })),
  });
}
