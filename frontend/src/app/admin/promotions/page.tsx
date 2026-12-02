'use client';

/**
 * Admin → Marketing & Promotions (spec V2 §5) — visual campaign builder with
 * live preview, scheduling, page targeting and publish/pause controls.
 * Campaigns render on the storefront through PromotionalSlot components; no
 * code changes are needed for routine campaign changes.
 */
import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, RefreshCw } from 'lucide-react';

interface Campaign {
  id?: string;
  name: string;
  description?: string;
  template: string;
  headline?: string;
  subtitle?: string;
  ctaText?: string;
  ctaUrl?: string;
  imageUrl?: string;
  mobileImageUrl?: string;
  bgColor?: string;
  gradient?: string;
  textColor?: string;
  couponCode?: string;
  placement: string;
  pages: string[];
  devices: string[];
  status: string;
  priority: number;
  startAt?: string;
  endAt?: string;
}

const PLACEMENTS = [
  { value: 'SHOP_TOP', label: 'Shop page top' },
  { value: 'CATEGORY_TOP', label: 'Category page top' },
  { value: 'PRODUCT_PAGE', label: 'Product details page' },
  { value: 'HOME_BETWEEN', label: 'Homepage (between sections)' },
  { value: 'CART', label: 'Cart' },
  { value: 'FOOTER', label: 'Footer' },
];

const STATUSES = ['DRAFT', 'SCHEDULED', 'PUBLISHED', 'PAUSED', 'EXPIRED', 'ARCHIVED'];
const TEMPLATES = ['full-width', 'split-image', 'product-spotlight', 'flash-sale', 'festival'];

const EMPTY: Campaign = {
  name: '', template: 'full-width', placement: 'SHOP_TOP', pages: [], devices: ['desktop', 'tablet', 'mobile'],
  status: 'DRAFT', priority: 0, bgColor: '#FAF6EB', textColor: '#1E3A2F',
};

const fmt = (d?: string) => (d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—');

const statusTone: Record<string, string> = {
  PUBLISHED: 'bg-forest/10 text-forest', SCHEDULED: 'bg-lavender/30 text-charcoal', DRAFT: 'bg-stone/10 text-stone',
  PAUSED: 'bg-champagne/30 text-bark', EXPIRED: 'bg-destructive/10 text-destructive', ARCHIVED: 'bg-stone/10 text-stone',
};

function LivePreview({ c }: { c: Campaign }) {
  return (
    <div className="rounded-xl border border-border p-4" data-testid="campaign-preview">
      <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-wide text-stone">Live preview</p>
      <div className="relative overflow-hidden rounded-card" style={c.gradient ? { background: c.gradient, color: c.textColor || '#fff' } : { background: c.bgColor || '#FAF6EB', color: c.textColor || '#1E3A2F' }}>
        {c.imageUrl && <div className="absolute inset-y-0 right-0 hidden w-1/2 md:block" style={{ backgroundImage: `url(${c.imageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />}
        <div className={`relative z-10 px-5 py-6 ${c.imageUrl ? 'md:w-1/2' : ''}`}>
          <p className="font-serif text-xl leading-snug">{c.headline || c.name || 'Campaign headline'}</p>
          {c.subtitle && <p className="mt-1 font-sans text-sm opacity-80">{c.subtitle}</p>}
          <div className="mt-3 flex items-center gap-2">
            {c.ctaText && <span className="rounded-full bg-forest px-3 py-1.5 font-sans text-xs font-medium text-ivory">{c.ctaText}</span>}
            {c.couponCode && <span className="rounded-full border border-dashed border-current px-2.5 py-1 font-mono text-xs">{c.couponCode}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminPromotionsPage() {
  const [items, setItems] = useState<Campaign[]>([]);
  const [draft, setDraft] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/v1/campaigns/admin', { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Failed to load campaigns');
      setItems((await res.json()).campaigns || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (!draft) return;
    setSaving(true); setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const body = JSON.stringify({ ...draft, startAt: draft.startAt || null, endAt: draft.endAt || null });
      const res = await fetch(draft.id ? `/api/v1/campaigns/admin/${draft.id}` : '/api/v1/campaigns/admin', {
        method: draft.id ? 'PUT' : 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setNotice(draft.id ? 'Campaign updated' : 'Campaign created');
      setDraft(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    const token = localStorage.getItem('adminToken');
    await fetch(`/api/v1/campaigns/admin/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
    await load();
  };

  const set = (patch: Partial<Campaign>) => setDraft((d) => (d ? { ...d, ...patch } : d));

  if (loading) return <div className="flex justify-center py-24"><div className="h-10 w-10 animate-spin rounded-full border-2 border-forest border-t-transparent" /></div>;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-charcoal">Marketing &amp; Promotions</h1>
          <p className="font-sans text-sm text-stone">Build campaigns, schedule them, target pages — storefront updates automatically</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 font-sans text-sm hover:bg-ivory"><RefreshCw className="h-4 w-4" /> Refresh</button>
          <button onClick={() => setDraft({ ...EMPTY })} className="inline-flex items-center gap-2 rounded-lg bg-forest px-4 py-2 font-sans text-sm font-medium text-ivory hover:bg-botanical"><Plus className="h-4 w-4" /> New campaign</button>
        </div>
      </div>

      {notice && <div className="rounded-lg border border-botanical/30 bg-mint/30 px-4 py-3 font-sans text-sm text-forest">{notice}</div>}
      {error && <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 font-sans text-sm text-destructive">{error}</div>}

      {draft && (
        <div className="grid gap-5 rounded-card border border-border bg-white p-5 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-3">
            <input className="field" placeholder="Campaign name (internal)" value={draft.name} onChange={(e) => set({ name: e.target.value })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <select className="field" value={draft.placement} onChange={(e) => set({ placement: e.target.value })} aria-label="Display position">
                {PLACEMENTS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
              <select className="field" value={draft.template} onChange={(e) => set({ template: e.target.value })} aria-label="Layout template">
                {TEMPLATES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <input className="field" placeholder="Headline" value={draft.headline || ''} onChange={(e) => set({ headline: e.target.value })} />
            <input className="field" placeholder="Subtitle" value={draft.subtitle || ''} onChange={(e) => set({ subtitle: e.target.value })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="field" placeholder="CTA text" value={draft.ctaText || ''} onChange={(e) => set({ ctaText: e.target.value })} />
              <input className="field" placeholder="CTA destination (/products)" value={draft.ctaUrl || ''} onChange={(e) => set({ ctaUrl: e.target.value })} />
            </div>
            <input className="field" placeholder="Desktop graphic URL (Cloudinary)" value={draft.imageUrl || ''} onChange={(e) => set({ imageUrl: e.target.value })} />
            <input className="field" placeholder="Mobile graphic URL" value={draft.mobileImageUrl || ''} onChange={(e) => set({ mobileImageUrl: e.target.value })} />
            <div className="grid gap-3 sm:grid-cols-3">
              <input className="field" placeholder="Coupon code" value={draft.couponCode || ''} onChange={(e) => set({ couponCode: e.target.value.toUpperCase() })} />
              <label className="font-sans text-xs text-stone">Start<input type="datetime-local" className="field" value={draft.startAt?.slice(0, 16) || ''} onChange={(e) => set({ startAt: e.target.value ? new Date(e.target.value).toISOString() : undefined })} /></label>
              <label className="font-sans text-xs text-stone">End<input type="datetime-local" className="field" value={draft.endAt?.slice(0, 16) || ''} onChange={(e) => set({ endAt: e.target.value ? new Date(e.target.value).toISOString() : undefined })} /></label>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="font-sans text-xs text-stone">Background<input type="color" className="field h-10" value={draft.bgColor || '#FAF6EB'} onChange={(e) => set({ bgColor: e.target.value })} /></label>
              <label className="font-sans text-xs text-stone">Text<input type="color" className="field h-10" value={draft.textColor || '#1E3A2F'} onChange={(e) => set({ textColor: e.target.value })} /></label>
              <label className="font-sans text-xs text-stone">Status
                <select className="field" value={draft.status} onChange={(e) => set({ status: e.target.value })}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              {['desktop', 'tablet', 'mobile'].map((d) => (
                <label key={d} className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 font-sans text-xs">
                  <input type="checkbox" checked={draft.devices.includes(d)} onChange={(e) => set({ devices: e.target.checked ? [...draft.devices, d] : draft.devices.filter((x) => x !== d) })} /> {d}
                </label>
              ))}
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={save} disabled={saving || !draft.name} className="btn btn-forest flex-1 disabled:opacity-60">{saving ? 'Saving…' : draft.id ? 'Save changes' : 'Create campaign'}</button>
              <button onClick={() => setDraft(null)} className="btn btn-ghost">Cancel</button>
            </div>
          </div>
          <LivePreview c={draft} />
        </div>
      )}

      <div className="overflow-x-auto rounded-card border border-border bg-white">
        <table className="w-full font-sans text-sm">
          <thead>
            <tr className="border-b border-border text-left text-stone">
              <th className="p-3">Campaign</th><th className="p-3">Placement</th><th className="p-3">Status</th><th className="p-3">Window</th><th className="p-3">Priority</th><th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr><td colSpan={6} className="p-6 text-center text-stone">No campaigns yet — create your first promotion above.</td></tr>
            )}
            {items.map((c) => (
              <tr key={c.id} className="border-b border-border/60">
                <td className="p-3 font-medium text-charcoal">{c.name}</td>
                <td className="p-3 text-stone">{PLACEMENTS.find((p) => p.value === c.placement)?.label || c.placement}</td>
                <td className="p-3"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusTone[c.status] || 'bg-stone/10 text-stone'}`}>{c.status}</span></td>
                <td className="p-3 text-xs text-stone">{fmt(c.startAt)} → {fmt(c.endAt)}</td>
                <td className="p-3 text-stone">{c.priority}</td>
                <td className="p-3">
                  <div className="flex gap-1.5">
                    <button onClick={() => setDraft({ ...c })} aria-label={`Edit ${c.name}`} className="rounded-lg p-2 hover:bg-ivory"><Pencil className="h-4 w-4 text-stone" /></button>
                    <button onClick={() => c.id && remove(c.id)} aria-label={`Delete ${c.name}`} className="rounded-lg p-2 hover:bg-destructive/10"><Trash2 className="h-4 w-4 text-destructive" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
