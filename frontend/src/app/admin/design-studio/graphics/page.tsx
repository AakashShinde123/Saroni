'use client';

/**
 * SARONI DESIGN STUDIO — Graphics & Visual Assets (Asset Library)
 * Central management for every site graphic: search, page/section/category
 * filters, metadata (alt text, name, page, slot, variant), replacement
 * history, drag-&-drop upload to Cloudinary with aspect-ratio guard, reset.
 * Also manages primary product images (Cloudinary → ProductImage rows).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, Check, Clock, UploadCloud, History, Image as ImageIcon,
  Info, Loader2, Package, RotateCcw, Search, Upload, X,
} from 'lucide-react';
import { assetApi, adminHeaders, type AssetLibraryRow, type AssetRevisionRow } from '@/lib/designApi';

interface AdminProduct { id: string; name: string; slug: string; images?: { url: string }[] }

const RATIO_TOLERANCE = 0.05;

async function fileRatio(file: File): Promise<{ w: number; h: number } | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    return { w: img.naturalWidth, h: img.naturalHeight };
  } catch { return null; } finally { URL.revokeObjectURL(url); }
}

export default function AssetLibraryPage() {
  const [assets, setAssets] = useState<AssetLibraryRow[]>([]);
  const [facets, setFacets] = useState<{ pages: string[]; sections: string[]; categories: string[]; formats: string[] }>({ pages: [], sections: [], categories: [], formats: [] });
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [cloudinaryLive, setCloudinaryLive] = useState<boolean | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err' | 'warn'; text: string } | null>(null);
  const [drawer, setDrawer] = useState<AssetLibraryRow | null>(null);
  const [drawerTab, setDrawerTab] = useState<'meta' | 'history'>('meta');
  const [history, setHistory] = useState<AssetRevisionRow[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const pendingUpload = useRef<string | null>(null);
  const dragAsset = useRef<string | null>(null);

  // product images tab
  const [tab, setTab] = useState<'graphics' | 'products'>('graphics');
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [productQuery, setProductQuery] = useState('');
  const [busyProduct, setBusyProduct] = useState<string | null>(null);
  const productFileRef = useRef<HTMLInputElement>(null);
  const pendingProduct = useRef<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, status] = await Promise.all([
        assetApi.list({ ...filters, ...(query ? { q: query } : {}) }),
        assetApi.status(),
      ]);
      setAssets(list.assets || []);
      if (Object.keys(filters).length === 0 && !query) setFacets(list.facets || { pages: [], sections: [], categories: [], formats: [] });
      setCloudinaryLive(Boolean(status?.cloudinary));
    } catch (e: any) {
      setToast({ kind: 'err', text: e?.message || 'Failed to load the asset library.' });
    } finally { setLoading(false); }
  }, [filters, query]);

  const loadProducts = useCallback(async () => {
    try {
      const data = await assetApi.products();
      setProducts(data?.data?.products ?? data?.products ?? []);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (tab === 'products' && products.length === 0) loadProducts(); }, [tab, products.length, loadProducts]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const openPicker = (assetId: string) => { pendingUpload.current = assetId; fileRef.current?.click(); };

  const doUpload = async (assetId: string, file: File, force = false) => {
    const asset = assets.find((a) => a.assetId === assetId);
    if (asset) {
      const dims = await fileRatio(file);
      if (dims) {
        const drift = Math.abs(dims.w / dims.h - asset.width / asset.height) / (asset.width / asset.height);
        if (drift > RATIO_TOLERANCE) {
          const ok = window.confirm(`Ratio check for ${assetId}\n\nSlot needs ${asset.aspectRatio}. Your file is ${dims.w}×${dims.h} — ${((drift * 100) | 0)}% off target.\n\nThe slot keeps its shape, so an off-ratio image may be cropped. Upload anyway?`);
          if (!ok) return;
        }
      }
    }
    setBusy(assetId);
    try {
      await assetApi.upload(assetId, file, {}, force);
      setToast({ kind: 'ok', text: `${assetId} uploaded — live on Cloudinary and saved to the database.` });
      load();
      if (drawer?.assetId === assetId) openDrawer({ ...drawer });
    } catch (e: any) {
      setToast({ kind: 'err', text: e?.message || 'Upload failed.' });
    } finally { setBusy(null); }
  };

  const onInputPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const id = pendingUpload.current;
    e.target.value = '';
    if (file && id) doUpload(id, file);
  };

  const openDrawer = async (asset: AssetLibraryRow) => {
    setDrawer(asset);
    setDrawerTab('meta');
    try { const h = await assetApi.history(asset.assetId); setHistory(h.revisions || []); } catch { setHistory([]); }
  };

  const saveMeta = async () => {
    if (!drawer) return;
    setBusy(drawer.assetId);
    try {
      await assetApi.updateMeta(drawer.assetId, {
        name: drawer.name, alt: drawer.alt, page: drawer.page,
        slot: drawer.slot, category: drawer.category, variant: drawer.variant,
      });
      setToast({ kind: 'ok', text: `${drawer.assetId} metadata saved.` });
      load();
    } catch (e: any) {
      setToast({ kind: 'err', text: e?.message || 'Failed to save metadata.' });
    } finally { setBusy(null); }
  };

  const resetAsset = async (assetId: string) => {
    if (!window.confirm(`Reset ${assetId} to the shipped default file?`)) return;
    setBusy(assetId);
    try {
      await assetApi.reset(assetId);
      setToast({ kind: 'ok', text: `${assetId} reset to default.` });
      load();
    } catch (e: any) {
      setToast({ kind: 'err', text: e?.message || 'Reset failed.' });
    } finally { setBusy(null); }
  };

  const syncAll = async () => {
    if (cloudinaryLive === false) {
      setToast({ kind: 'err', text: 'Cloudinary is not configured — set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET first.' });
      return;
    }
    if (!window.confirm('Upload every shipped default graphic to Cloudinary and link it in the database?')) return;
    setSyncing(true);
    try {
      const r = await assetApi.syncGraphics();
      // Show WHY assets were skipped so "0 uploaded, 52 skipped" is never a mystery
      const reasons: Record<string, number> = {};
      for (const s of r.details?.skipped || []) {
        const key = String(s.reason || '').startsWith('already') ? 'already on Cloudinary'
          : String(s.reason || '').startsWith('default file missing') ? 'default file missing'
          : 'other';
        reasons[key] = (reasons[key] || 0) + 1;
      }
      const reasonText = Object.entries(reasons).map(([k, v]) => `${v} ${k}`).join(', ');
      setToast({ kind: 'ok', text: `Synced: ${r.uploaded} uploaded, ${r.skipped} skipped${reasonText ? ` (${reasonText})` : ''}, ${r.failed} failed.` });
      load();
    } catch (e: any) {
      setToast({ kind: 'err', text: e?.message || 'Bulk sync failed.' });
    } finally { setSyncing(false); }
  };

  const uploadProductImage = async (productId: string, file: File) => {
    setBusyProduct(productId);
    try {
      await assetApi.uploadProductImage(productId, file);
      setToast({ kind: 'ok', text: 'Product image updated — cards, hero and product page share it.' });
      loadProducts();
    } catch (e: any) {
      setToast({ kind: 'err', text: e?.message || 'Upload failed.' });
    } finally { setBusyProduct(null); }
  };

  const filteredProducts = products.filter((p) => !productQuery || p.name.toLowerCase().includes(productQuery.toLowerCase()) || p.slug.includes(productQuery.toLowerCase()));
  void adminHeaders;

  return (
    <div className="min-h-screen bg-gray-50">
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onInputPicked} />
      <input ref={productFileRef} type="file" accept="image/*" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; const id = pendingProduct.current; e.target.value = ''; if (f && id) uploadProductImage(id, f); }} />

      {/* header */}
      <div className="border-b border-gray-200 bg-white px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
              <ImageIcon className="h-6 w-6 text-slate-700" /> Graphics &amp; Visual Assets
            </h1>
            <p className="mt-1 text-sm text-gray-500">Saroni Asset Manager — every graphic individually replaceable, on Cloudinary, tracked in the database.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${cloudinaryLive ? 'bg-slate-50 text-slate-700' : cloudinaryLive === false ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-500'}`}>
              <span className={`h-2 w-2 rounded-full ${cloudinaryLive ? 'bg-slate-500' : cloudinaryLive === false ? 'bg-amber-500' : 'bg-gray-400'}`} />
              {cloudinaryLive === true ? 'Cloudinary connected' : cloudinaryLive === false ? 'Cloudinary not configured' : 'Checking…'}
            </span>
            <button onClick={syncAll} disabled={syncing} className="inline-flex items-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60">
              {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />} Sync all → Cloudinary
            </button>
          </div>
        </div>

        <div className="mt-5 flex gap-1 rounded-xl bg-gray-100 p-1 w-fit">
          {([['graphics', 'Site graphics', ImageIcon], ['products', 'Product images', Package]] as const).map(([key, label, Icon]) => (
            <button key={key} onClick={() => setTab(key)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${tab === key ? 'bg-white text-gray-900 shadow' : 'text-gray-500 hover:text-gray-800'}`}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div className={`sticky top-3 z-50 mx-6 mt-4 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm shadow-lg ${toast.kind === 'ok' ? 'border-slate-200 bg-slate-50 text-slate-800' : toast.kind === 'warn' ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
          {toast.kind === 'ok' ? <Check className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />}
          <span className="whitespace-pre-wrap">{toast.text}</span>
          <button onClick={() => setToast(null)} className="ml-auto"><X className="h-4 w-4" /></button>
        </div>
      )}

      <div className="p-6">
        {tab === 'graphics' ? (
          <>
            {/* filters */}
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search asset id or name…"
                  className="w-64 rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-slate-600" />
              </div>
              {([['page', 'Page'], ['section', 'Section'], ['category', 'Category'], ['format', 'Format']] as const).map(([key, label]) => (
                <select key={key} value={filters[key] || ''} onChange={(e) => setFilters((f) => ({ ...f, [key]: e.target.value }))}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-600">
                  <option value="">{label}: all</option>
                  {(facets[key === 'page' ? 'pages' : key === 'section' ? 'sections' : key === 'category' ? 'categories' : 'formats'] || []).map((v: string) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              ))}
              <button onClick={() => setFilters({})} className="rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-100">Clear</button>
              <span className="ml-auto text-sm text-gray-500">{assets.length} assets</span>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-24 text-gray-400"><Loader2 className="h-6 w-6 animate-spin" /></div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {assets.map((a) => (
                  <div key={a.assetId}
                    onDragOver={(e) => { e.preventDefault(); dragAsset.current = a.assetId; }}
                    onDragLeave={() => { dragAsset.current = null; }}
                    onDrop={(e) => { e.preventDefault(); dragAsset.current = null; const f = e.dataTransfer.files?.[0]; if (f) doUpload(a.assetId, f); }}
                    className={`rounded-2xl border bg-white p-4 transition ${busy === a.assetId ? 'opacity-70' : ''}`}>
                    <div className="flex gap-4">
                      <button onClick={() => openDrawer(a)} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100 ring-1 ring-gray-200" title="Open details">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={a.url} alt={a.alt || a.assetId} className="h-full w-full object-cover" />
                        {a.overridden && <span className="absolute right-1 top-1 rounded bg-slate-600 px-1.5 py-0.5 text-[0.55rem] font-bold text-white">CLOUDINARY</span>}
                      </button>
                      <div className="min-w-0 flex-1">
                        <button onClick={() => openDrawer(a)} className="block truncate font-mono text-xs font-bold text-gray-900 hover:text-slate-700">{a.assetId}</button>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          <span className="rounded-full bg-slate-50 px-2 py-0.5 text-[0.65rem] font-semibold text-slate-700">{a.aspectRatio} · {a.orientation}</span>
                          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[0.65rem] font-semibold text-gray-600">{a.format} · {a.width}×{a.height}</span>
                          {a.variant && <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[0.65rem] font-semibold text-indigo-700">{a.variant}</span>}
                        </div>
                        <p className="mt-1 truncate text-[0.68rem] text-gray-400">{a.page} · {a.slot}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <button onClick={() => openPicker(a.assetId)} disabled={busy === a.assetId}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gray-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-gray-800 disabled:opacity-60">
                        {busy === a.assetId ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                        {a.overridden ? 'Replace' : 'Upload'}
                      </button>
                      {a.overridden && (
                        <button onClick={() => resetAsset(a.assetId)} title="Reset to shipped default"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-50">
                          <RotateCcw className="h-3.5 w-3.5" /> Reset
                        </button>
                      )}
                      <button onClick={() => openDrawer(a)} title="Details & history"
                        className="inline-flex items-center rounded-lg border border-gray-300 px-2.5 py-2 text-gray-500 transition hover:bg-gray-50">
                        <Info className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <input value={productQuery} onChange={(e) => setProductQuery(e.target.value)} placeholder="Search products…"
                className="w-72 rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-600" />
              <p className="text-sm text-gray-500">{filteredProducts.length} products · one primary image each (cards, hero, product page)</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((p) => {
                const url = p.images?.[0]?.url;
                return (
                  <div key={p.id} className="rounded-2xl border border-gray-200 bg-white p-4">
                    <div className="flex gap-4">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100 ring-1 ring-gray-200">
                        {url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={url} alt={p.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-gray-300"><ImageIcon className="h-7 w-7" /></div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-900">{p.name}</p>
                        <p className="truncate font-mono text-[0.68rem] text-gray-400">{p.slug}</p>
                        {url ? (
                          <span className="mt-1 inline-block rounded-full bg-slate-50 px-2 py-0.5 text-[0.65rem] font-semibold text-slate-700">Image set</span>
                        ) : (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[0.65rem] font-semibold text-amber-700">
                            <AlertTriangle className="h-3 w-3" /> No image — placeholder shows
                          </span>
                        )}
                      </div>
                    </div>
                    <button onClick={() => { pendingProduct.current = p.id; productFileRef.current?.click(); }} disabled={busyProduct === p.id}
                      className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-gray-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-gray-800 disabled:opacity-60">
                      {busyProduct === p.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                      {url ? 'Replace image' : 'Upload image'}
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* details drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={() => setDrawer(null)}>
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-sm font-bold text-gray-900">{drawer.assetId}</p>
                <p className="text-xs text-gray-400">{drawer.aspectRatio} · {drawer.orientation} · {drawer.fit}</p>
              </div>
              <button onClick={() => setDrawer(null)}><X className="h-5 w-5 text-gray-400" /></button>
            </div>
            <div className="mt-4 flex gap-1 rounded-lg bg-gray-100 p-1 w-fit">
              {([['meta', 'Metadata'], ['history', 'History']] as const).map(([key, label]) => (
                <button key={key} onClick={() => setDrawerTab(key)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${drawerTab === key ? 'bg-white shadow' : 'text-gray-500'}`}>
                  {key === 'history' && <Clock className="h-3.5 w-3.5" />} {label}
                </button>
              ))}
            </div>

            {drawerTab === 'meta' ? (
              <div className="mt-5 space-y-3">
                {([['name', 'Asset name'], ['alt', 'Alt text (accessibility/SEO)'], ['page', 'Page'], ['slot', 'Section / slot'], ['category', 'Category'], ['variant', 'Variant (desktop/mobile)']] as const).map(([key, label]) => (
                  <label key={key} className="block">
                    <span className="mb-1 block text-xs font-semibold text-gray-600">{label}</span>
                    <input value={(drawer as any)[key] ?? ''} onChange={(e) => setDrawer({ ...drawer, [key]: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-slate-600" />
                  </label>
                ))}
                <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-500">
                  <p><span className="font-semibold text-gray-700">Used as:</span> {drawer.usage || 'site graphic'}</p>
                  <p className="mt-1"><span className="font-semibold text-gray-700">Current file:</span> {drawer.overridden ? 'Cloudinary override' : 'shipped default'}</p>
                  {drawer.createdBy && <p className="mt-1"><span className="font-semibold text-gray-700">Last upload by:</span> {drawer.createdBy}</p>}
                </div>
                <button onClick={saveMeta} disabled={busy === drawer.assetId}
                  className="w-full rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60">
                  {busy === drawer.assetId ? 'Saving…' : 'Save metadata'}
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-2">
                {history.length === 0 && <p className="text-sm text-gray-400">No replacements yet — this slot still uses its shipped default.</p>}
                {history.map((h) => (
                  <div key={h.id} className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={h.url} alt="" className="h-10 w-10 rounded object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-gray-800">{h.changeType}</p>
                      <p className="text-[0.68rem] text-gray-400">{new Date(h.createdAt).toLocaleString()} · {h.changedBy || 'system'}</p>
                    </div>
                    <History className="h-3.5 w-3.5 text-gray-300" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
