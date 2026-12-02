/**
 * SARONI DESIGN STUDIO — admin API client
 * All requests carry the admin Bearer token and hit /api/v1/design + /api/v1/media.
 */
export interface DesignConfigRow {
  id: string;
  kind: string;
  key: string;
  status: string;
  data: unknown;
  version: number;
  updatedBy?: string | null;
  updatedAt?: string;
}

export interface RevisionRow {
  id: string;
  kind: string;
  key: string;
  version: number;
  data: unknown;
  changedBy?: string | null;
  note?: string | null;
  createdAt: string;
}

function headers(json = false): HeadersInit {
  const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
  const base: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
  if (json) base['Content-Type'] = 'application/json';
  return base;
}

async function unwrap<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok || (data && data.success === false)) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  return data as T;
}

export const designApi = {
  overview: () => fetch('/api/v1/design/admin/overview', { headers: headers() }).then(unwrap<any>),
  getConfig: (kind: string) => fetch(`/api/v1/design/admin/config/${kind}`, { headers: headers() }).then(unwrap<{ success: boolean; configs: DesignConfigRow[] }>),
  saveDraft: (kind: string, key: string, data: unknown) =>
    fetch(`/api/v1/design/admin/config/${kind}/${encodeURIComponent(key)}`, {
      method: 'PUT', headers: headers(true), body: JSON.stringify({ data }),
    }).then(unwrap<any>),
  publish: (kind: string, key: string, note?: string) =>
    fetch(`/api/v1/design/admin/config/${kind}/${encodeURIComponent(key)}/publish`, {
      method: 'POST', headers: headers(true), body: JSON.stringify({ note }),
    }).then(unwrap<any>),
  revisions: (kind: string, key: string) =>
    fetch(`/api/v1/design/admin/config/${kind}/${encodeURIComponent(key)}/revisions`, { headers: headers() }).then(unwrap<{ revisions: RevisionRow[] }>),
  rollback: (kind: string, key: string, version: number) =>
    fetch(`/api/v1/design/admin/config/${kind}/${encodeURIComponent(key)}/rollback`, {
      method: 'POST', headers: headers(true), body: JSON.stringify({ version }),
    }).then(unwrap<any>),
  audit: () => fetch('/api/v1/design/admin/audit', { headers: headers() }).then(unwrap<any>),
};

export interface AssetLibraryRow {
  assetId: string;
  name: string;
  defaultPath: string;
  url: string;
  overridden: boolean;
  width: number;
  height: number;
  aspectRatio: string;
  orientation: string;
  fit: string;
  format: string;
  bytes: number | null;
  section: string;
  page: string;
  slot: string;
  category: string | null;
  variant: string | null;
  alt: string | null;
  createdBy: string | null;
  usage: string | null;
  updatedAt: string | null;
}

export interface AssetRevisionRow {
  id: string;
  assetId: string;
  url: string;
  width?: number | null;
  height?: number | null;
  format?: string | null;
  bytes?: number | null;
  changedBy?: string | null;
  changeType: string;
  createdAt: string;
}

export const assetApi = {
  list: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetch(`/api/v1/media/admin/assets${qs ? `?${qs}` : ''}`, { headers: headers() }).then(unwrap<any>);
  },
  updateMeta: (assetId: string, patch: Record<string, string | null>) =>
    fetch(`/api/v1/media/admin/assets/${encodeURIComponent(assetId)}`, {
      method: 'PATCH', headers: headers(true), body: JSON.stringify(patch),
    }).then(unwrap<any>),
  history: (assetId: string) =>
    fetch(`/api/v1/media/admin/assets/${encodeURIComponent(assetId)}/history`, { headers: headers() }).then(unwrap<{ revisions: AssetRevisionRow[] }>),
  upload: async (assetId: string, file: File, meta: Record<string, string> = {}, force = false) => {
    const form = new FormData();
    form.append('image', file);
    for (const [k, v] of Object.entries(meta)) form.append(k, v);
    return fetch(`/api/v1/media/admin/${encodeURIComponent(assetId)}${force ? '?force=1' : ''}`, {
      method: 'PUT', headers: headers(), body: form,
    }).then(unwrap<any>);
  },
  reset: (assetId: string) =>
    fetch(`/api/v1/media/admin/${encodeURIComponent(assetId)}`, { method: 'DELETE', headers: headers() }).then(unwrap<any>),
  uploadProductImage: async (productId: string, file: File) => {
    const form = new FormData();
    form.append('image', file);
    return fetch(`/api/v1/media/admin/products/${productId}/image`, {
      method: 'PUT', headers: headers(), body: form,
    }).then(unwrap<any>);
  },
  syncGraphics: () => fetch('/api/v1/media/admin/sync-graphics', { method: 'POST', headers: headers(true), body: '{}' }).then(unwrap<any>),
  status: () => fetch('/api/v1/media/status', { headers: headers() }).then(unwrap<any>),
  products: () => fetch('/api/v1/admin/products?page=1&limit=100', { headers: headers() }).then((r) => r.json()),
};

export { headers as adminHeaders };
