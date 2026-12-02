'use client';

/**
 * TanStack Query architecture (spec PART 17 — implemented 2026-12-02).
 * Central query-key factories + reusable hooks. The QueryClient is configured
 * in src/app/providers.tsx (staleTime 60s, retry 1). Cache is isolated on
 * logout via queryClient.clear() in AuthContext.
 */
import { useQuery, useMutation, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import { productsApi, categoriesApi, ordersApi } from '@/lib/api';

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
    queryKey: queryKeys.products(filters),
    queryFn: () => productsApi.getAll(filters as never).then((r: any) => r.data),
    enabled,
    staleTime: STALE.standard,
  });
}

export function useProduct(slug: string, enabled = true): UseQueryResult<any> {
  return useQuery({
    queryKey: queryKeys.product(slug),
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
    queryKey: queryKeys.categories(),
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
