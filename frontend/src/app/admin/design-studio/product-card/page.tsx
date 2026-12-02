'use client';

/**
 * SARONI DESIGN STUDIO — Product Card Designer
 * Controls the two-layer product composition (decorative background + packshot)
 * plus card chrome, with live previews using real product imagery at
 * desktop/tablet/mobile sizes. Draft → preview → publish → rollback.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Eye, Layers, Loader2, Package, RotateCcw, Save, X } from 'lucide-react';
import { ProductStage } from '@/components/ProductStage';
import { designApi, type RevisionRow } from '@/lib/designApi';
import { CARD_DEFAULT, CARD_PRESETS, type CardStageConfig } from '@/lib/design-defaults';

interface SampleProduct {
  id: string; name: string; slug: string; price: number; mrp?: number | null;
  imageUrl: string | null; category: { name: string; slug: string } | null;
}

const SHADOW_OPTS = ['none', 'soft', 'lifted'] as const;
const PRESET_OPTS = ['organic-circle', 'organic-blob', 'arch', 'soft-square', 'transparent'] as const;
const POS = ['top-left', 'top-right'] as const;
const BADGE_STYLES = ['gold', 'green', 'pink'] as const;
const HOVER_OPTS = ['lift', 'zoom', 'none'] as const;

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const safe = /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#ffffff';
  return (
    <label className="flex items-center justify-between gap-3 py-1.5">
      <span className="text-xs font-semibold text-gray-600">{label}</span>
      <span className="flex items-center gap-2">
        <input type="color" value={safe} onChange={(e) => onChange(e.target.value)} className="h-7 w-9 cursor-pointer rounded border border-gray-300" />
        <input value={value} onChange={(e) => onChange(e.target.value)} className="w-24 rounded border border-gray-300 px-2 py-1 font-mono text-xs outline-none focus:border-emerald-600" />
      </span>
    </label>
  );
}

function RangeField({ label, value, min, max, step = 1, suffix = '', onChange }: { label: string; value: number; min: number; max: number; step?: number; suffix?: string; onChange: (v: number) => void }) {
  return (
    <label className="block py-1.5">
      <span className="mb-1 flex items-center justify-between text-xs font-semibold text-gray-600">
        {label}<span className="font-mono text-gray-400">{Math.round(value * 100) / 100}{suffix}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-emerald-700" />
    </label>
  );
}

function SelectField<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 py-1.5">
      <span className="text-xs font-semibold text-gray-600">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className="rounded border border-gray-300 px-2 py-1.5 text-xs outline-none focus:border-emerald-600">
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}

export default function ProductCardDesignerPage() {
  const [cfg, setCfg] = useState<CardStageConfig>(CARD_DEFAULT);
  const [sample, setSample] = useState<SampleProduct | null>(null);
  const [sample2, setSample2] = useState<SampleProduct | null>(null);
  const [previewWidth, setPreviewWidth] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState<{ version: number; updatedBy?: string; updatedAt?: string } | null>(null);
  const [revisions, setRevisions] = useState<RevisionRow[]>([]);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [key, setKey] = useState('default');

  const set = <K extends keyof CardStageConfig>(k: K, v: CardStageConfig[K]) => { setCfg((c) => ({ ...c, [k]: v })); setDirty(true); };

  const load = useCallback(async () => {
    try {
      const [conf, revs] = await Promise.all([
        designApi.getConfig('card'),
        designApi.revisions('card', key),
      ]);
      const draft = conf.configs?.find((c: any) => c.status === 'DRAFT' && c.key === key);
      const pub = conf.configs?.find((c: any) => c.status === 'PUBLISHED' && c.key === key);
      setCfg({ ...CARD_DEFAULT, ...(pub?.data || CARD_DEFAULT), ...(draft?.data || {}) });
      setPublished(pub ? { version: pub.version, updatedBy: pub.updatedBy ?? undefined, updatedAt: pub.updatedAt } : null);
      setRevisions(revs.revisions || []);
      setDirty(false);
    } catch (e: any) { setToast({ kind: 'err', text: e?.message || 'Failed to load config.' }); }
  }, [key]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 5000); return () => clearTimeout(t); }, [toast]);

  // sample products with real imagery
  useEffect(() => {
    fetch('/api/v1/products?limit=8&sort=featured')
      .then((r) => r.json())
      .then((d) => {
        const list = d?.data?.products ?? d?.products ?? [];
        const mapped = list.map((p: any) => ({
          id: String(p.id), name: p.name, slug: p.slug, price: Number(p.price) || 0, mrp: p.mrp ? Number(p.mrp) : null,
          imageUrl: p.images?.[0]?.url ?? null,
          category: p.category ? { name: p.category.name, slug: p.category.slug } : null,
        }));
        setSample(mapped.find((p: SampleProduct) => p.imageUrl) || mapped[0] || null);
        setSample2(mapped.filter((p: SampleProduct) => p.imageUrl)[1] || mapped[1] || null);
      }).catch(() => { /* placeholder fallback below */ });
  }, []);

  const fallbackProduct: SampleProduct = useMemo(() => ({
    id: 'preview', name: 'Saroni Botanical Gel', slug: 'preview', price: 450, mrp: 600,
    imageUrl: null, category: { name: 'Skin Care', slug: 'skin-care' },
  }), []);

  const previewProduct = sample ?? fallbackProduct;
  const previewProduct2 = sample2 ?? fallbackProduct;

  const saveDraft = async () => {
    setSaving(true);
    try {
      await designApi.saveDraft('card', key, cfg);
      setToast({ kind: 'ok', text: 'Draft saved — preview it, then publish to apply on the live site.' });
      setDirty(false);
    } catch (e: any) { setToast({ kind: 'err', text: e?.message || 'Save failed.' }); }
    finally { setSaving(false); }
  };

  const publish = async () => {
    setPublishing(true);
    try {
      await designApi.saveDraft('card', key, cfg);
      const r = await designApi.publish('card', key, 'Product card designer');
      setToast({ kind: 'ok', text: `Published v${r.version} — live on the storefront.` });
      setDirty(false);
      load();
    } catch (e: any) { setToast({ kind: 'err', text: e?.message || 'Publish failed.' }); }
    finally { setPublishing(false); }
  };

  const rollback = async (version: number) => {
    if (!window.confirm(`Restore card design to v${version}?`)) return;
    try {
      await designApi.rollback('card', key, version);
      setToast({ kind: 'ok', text: `Restored v${version} and published it.` });
      load();
    } catch (e: any) { setToast({ kind: 'err', text: e?.message || 'Rollback failed.' }); }
  };

  const widthPx = previewWidth === 'desktop' ? 360 : previewWidth === 'tablet' ? 300 : 250;

  const previewCard = (p: SampleProduct, scale = 1) => (
    <div className="group relative flex flex-col">
      <div className="relative">
        <div className="relative block aspect-[1/1.05]" style={{ width: widthPx * scale }}>
          <ProductStage product={{ ...p, tagline: '', form: p.category?.name ?? 'Saroni', size: '', badge: null, weight: null, weightUnit: null, images: p.imageUrl ? [{ url: p.imageUrl }] : [], stockQuantity: 10 } as any} configOverride={cfg} className="h-full w-full" />
        </div>
        <span className={`absolute ${cfg.badgePosition === 'top-right' ? 'right-3 top-3' : 'left-3 top-3'} rounded-full bg-forest px-3.5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ivory`}>Bestseller</span>
        <span className={`absolute ${cfg.wishlistPosition === 'top-left' ? 'left-3 top-3' : 'right-3 top-3'} grid h-11 w-11 place-items-center rounded-full bg-white/85 shadow-md`}>♡</span>
      </div>
      <div className="mt-4 flex flex-1 flex-col px-1" style={{ width: widthPx * scale }}>
        <p className="eyebrow text-[0.66rem] text-botanical">{p.category?.name ?? 'Saroni'}</p>
        <h3 className="mt-2 font-serif text-[1.35rem] leading-snug text-forest">{p.name}</h3>
        <div className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="font-serif text-2xl font-medium" style={{ color: cfg.priceColor }}>₹{p.price}</span>
          {p.mrp && <><span className="text-sm text-charcoal/50 line-through">₹{p.mrp}</span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold text-forest ${cfg.discountBadgeStyle === 'gold' ? 'bg-champagne/70' : cfg.discountBadgeStyle === 'green' ? 'bg-botanical/15' : 'bg-rose'}`}>33% off</span></>}
        </div>
        <button className="mt-4 w-full rounded-full bg-forest px-6 py-3 text-sm font-semibold text-ivory">Add to bag</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {toast && (
        <div className={`fixed right-6 top-6 z-50 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm shadow-lg ${toast.kind === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
          {toast.kind === 'ok' ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />} {toast.text}
        </div>
      )}

      <div className="border-b border-gray-200 bg-white px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2.5 text-2xl font-bold text-gray-900"><Layers className="h-6 w-6 text-emerald-700" /> Product Card Designer</h1>
            <p className="mt-1 text-sm text-gray-500">
              Two-layer composition: the decorative background stays an independent layer; the product image sits above it. Publish applies sitewide.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {published && <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600">Live: v{published.version}{published.updatedBy ? ` · ${published.updatedBy}` : ''}</span>}
            {dirty && <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">Unsaved draft</span>}
            <button onClick={saveDraft} disabled={saving} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save draft
            </button>
            <button onClick={publish} disabled={publishing} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">
              {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />} Publish
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 p-6 lg:grid-cols-[380px_1fr]">
        {/* controls */}
        <div className="space-y-4">
          <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-400">Background preset</h2>
            <div className="grid grid-cols-2 gap-2">
              {CARD_PRESETS.map((p) => (
                <button key={p.id} onClick={() => { setCfg((c) => ({ ...c, ...p.patch })); setDirty(true); }}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${cfg.backgroundColor === p.patch.backgroundColor && (cfg.preset === p.patch.preset) ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                  <span className="h-5 w-5 rounded-full border border-black/10" style={{ background: p.patch.backgroundColor ?? 'transparent' }} />
                  {p.label}
                </button>
              ))}
            </div>
            <SelectField label="Shape" value={cfg.preset} options={PRESET_OPTS} onChange={(v) => set('preset', v)} />
            <ColorField label="Background color" value={cfg.backgroundColor} onChange={(v) => set('backgroundColor', v)} />
            <ColorField label="Gradient second stop" value={cfg.backgroundColor2} onChange={(v) => set('backgroundColor2', v)} />
            <label className="flex items-center justify-between py-1.5 text-xs font-semibold text-gray-600">
              Use gradient
              <input type="checkbox" checked={cfg.backgroundGradient} onChange={(e) => set('backgroundGradient', e.target.checked)} className="h-4 w-4 accent-emerald-700" />
            </label>
            <RangeField label="Background opacity" value={cfg.backgroundOpacity} min={0.1} max={1} step={0.05} onChange={(v) => set('backgroundOpacity', v)} />
            <RangeField label="Background size" value={cfg.backgroundSize} min={30} max={100} suffix="%" onChange={(v) => set('backgroundSize', v)} />
            <RangeField label="Background X" value={cfg.backgroundPositionX} min={0} max={100} suffix="%" onChange={(v) => set('backgroundPositionX', v)} />
            <RangeField label="Background Y" value={cfg.backgroundPositionY} min={0} max={100} suffix="%" onChange={(v) => set('backgroundPositionY', v)} />
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-400">Product image</h2>
            <RangeField label="Image scale" value={cfg.imageScale} min={0.5} max={1.4} step={0.02} onChange={(v) => set('imageScale', v)} />
            <RangeField label="Image X position" value={cfg.imagePositionX} min={20} max={80} suffix="%" onChange={(v) => set('imagePositionX', v)} />
            <RangeField label="Image Y position" value={cfg.imagePositionY} min={20} max={80} suffix="%" onChange={(v) => set('imagePositionY', v)} />
            <RangeField label="Max width" value={cfg.imageMaxWidth} min={40} max={100} suffix="%" onChange={(v) => set('imageMaxWidth', v)} />
            <RangeField label="Max height" value={cfg.imageMaxHeight} min={40} max={100} suffix="%" onChange={(v) => set('imageMaxHeight', v)} />
            <RangeField label="Image padding" value={cfg.imagePadding} min={0} max={20} suffix="%" onChange={(v) => set('imagePadding', v)} />
            <label className="flex items-center justify-between py-1.5 text-xs font-semibold text-gray-600">
              Image drop-shadow
              <input type="checkbox" checked={cfg.imageShadow} onChange={(e) => set('imageShadow', e.target.checked)} className="h-4 w-4 accent-emerald-700" />
            </label>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-400">Card surface &amp; chrome</h2>
            <ColorField label="Card background" value={cfg.cardBackground} onChange={(v) => set('cardBackground', v)} />
            <RangeField label="Card corner radius" value={cfg.cardRadius} min={0} max={48} suffix="px" onChange={(v) => set('cardRadius', v)} />
            <SelectField label="Card shadow" value={cfg.cardShadow} options={SHADOW_OPTS} onChange={(v) => set('cardShadow', v)} />
            <SelectField label="Badge position" value={cfg.badgePosition} options={POS} onChange={(v) => set('badgePosition', v)} />
            <SelectField label="Wishlist position" value={cfg.wishlistPosition} options={POS} onChange={(v) => set('wishlistPosition', v)} />
            <ColorField label="Price color" value={cfg.priceColor} onChange={(v) => set('priceColor', v)} />
            <SelectField label="Discount badge style" value={cfg.discountBadgeStyle} options={BADGE_STYLES} onChange={(v) => set('discountBadgeStyle', v)} />
            <SelectField label="Hover effect" value={cfg.hoverEffect} options={HOVER_OPTS} onChange={(v) => set('hoverEffect', v)} />
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-400">Version history</h2>
            {revisions.length === 0 && <p className="text-xs text-gray-400">No published versions yet.</p>}
            <div className="space-y-2">
              {revisions.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2 text-xs">
                  <div>
                    <p className="font-semibold text-gray-800">v{r.version} — {r.note || 'publish'}</p>
                    <p className="text-gray-400">{new Date(r.createdAt).toLocaleString()} · {r.changedBy || 'system'}</p>
                  </div>
                  <button onClick={() => rollback(r.version)} className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-2 py-1 font-semibold text-gray-600 hover:bg-gray-50">
                    <RotateCcw className="h-3 w-3" /> Restore
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* previews */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide text-gray-400">Live preview — real product imagery</h2>
            <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
              {([['desktop', 'Desktop'], ['tablet', 'Tablet'], ['mobile', 'Mobile']] as const).map(([w, label]) => (
                <button key={w} onClick={() => setPreviewWidth(w)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${previewWidth === w ? 'bg-white shadow' : 'text-gray-500'}`}>{label}</button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto rounded-xl bg-gray-50 p-8">
            <div className="flex flex-wrap items-start gap-10">
              {previewCard(previewProduct)}
              {previewProduct2 && previewCard(previewProduct2)}
              <div style={{ width: widthPx * 0.75 }}>
                <div className="mb-2 rounded text-center text-[0.65rem] font-semibold uppercase tracking-wider text-gray-400">
                  <Package className="mr-1 inline h-3 w-3" /> {previewWidth} · {Math.round(widthPx * 0.75)}px
                </div>
                {previewCard(previewProduct, 0.75)}
              </div>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-gray-400">
            Transparent PNG/WebP packshots layer directly over the decorative background. Square JPEG photos also render correctly (object-contain, never cropped) — when you upload transparent cutouts later they will float over the circle exactly like the reference design.
          </p>
        </div>
      </div>
    </div>
  );
}
