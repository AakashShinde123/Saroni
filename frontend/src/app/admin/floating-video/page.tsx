'use client';

/**
 * Admin → Marketing → Floating Video Ads (spec V2 §7.4).
 * Upload/choose Cloudinary videos, configure CTA, position, dimensions,
 * page targeting, schedule and priority. The storefront FloatingPromoVideo
 * component renders whatever this page publishes.
 */
import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, RefreshCw } from 'lucide-react';
import GraphicUrlField, { SLOTS } from '@/components/admin/GraphicUrlField';

interface FloatingVideoAd {
  id?: string;
  title: string;
  description?: string;
  videoUrl: string;
  videoPublicId?: string;
  posterUrl?: string;
  ctaText?: string;
  ctaUrl?: string;
  position: string;
  desktopWidth: number;
  mobileWidth: number;
  pages: string[];
  devices: string[];
  enabled: boolean;
  status: string;
  frequency: string;
  autoplay: boolean;
  muted: boolean;
  priority: number;
  startAt?: string;
  endAt?: string;
  derivedStatus?: string;
}

const EMPTY: FloatingVideoAd = {
  title: '', videoUrl: '', position: 'left', desktopWidth: 150, mobileWidth: 110,
  pages: [], devices: ['desktop', 'tablet', 'mobile'], enabled: false, priority: 0,
  status: 'draft', frequency: 'always', autoplay: true, muted: true,
};

export default function AdminFloatingVideoPage() {
  const [ads, setAds] = useState<FloatingVideoAd[]>([]);
  const [draft, setDraft] = useState<FloatingVideoAd | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/v1/promo-video/admin', { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        // actionable message for 503 DB_UNREACHABLE etc.
        throw new Error(data.message || data.error || 'Failed to load ads');
      }
      setAds((await res.json()).ads || []);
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
      const res = await fetch(draft.id ? `/api/v1/promo-video/admin/${draft.id}` : '/api/v1/promo-video/admin', {
        method: draft.id ? 'PUT' : 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...draft, startAt: draft.startAt || null, endAt: draft.endAt || null }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setNotice(draft.id ? 'Ad updated' : 'Ad created');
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
    await fetch(`/api/v1/promo-video/admin/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
    await load();
  };

  const set = (patch: Partial<FloatingVideoAd>) => setDraft((d) => (d ? { ...d, ...patch } : d));

  if (loading) return <div className="flex justify-center py-24"><div className="h-10 w-10 animate-spin rounded-full border-2 border-zinc-300 border-t-transparent" /></div>;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-charcoal">Floating Video Ads</h1>
          <p className="font-sans text-sm text-stone">Compact 9:16 promotional video window shown on the storefront</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 font-sans text-sm hover:bg-zinc-50"><RefreshCw className="h-4 w-4" /> Refresh</button>
          <button onClick={() => setDraft({ ...EMPTY })} className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 font-sans text-sm font-medium text-zinc-100 hover:bg-indigo-600"><Plus className="h-4 w-4" /> New video ad</button>
        </div>
      </div>

      {notice && <div className="rounded-lg border border-indigo-300/30 bg-zinc-100/30 px-4 py-3 font-sans text-sm text-zinc-800">{notice}</div>}
      {error && <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 font-sans text-sm text-destructive">{error}</div>}

      {draft && (
        <div className="space-y-3 rounded-card border border-border bg-white p-5">
          <input className="field" placeholder="Campaign title" value={draft.title} onChange={(e) => set({ title: e.target.value })} />
          <input className="field" placeholder="Video URL or Cloudinary public ID (required)" value={draft.videoUrl} onChange={(e) => set({ videoUrl: e.target.value })} />
          <GraphicUrlField label="Poster image (Cloudinary)" value={draft.posterUrl || ''} onChange={(v) => set({ posterUrl: v })} slot={SLOTS.videoPoster} placeholder="Video plays without poster" />
          <div className="grid gap-3 sm:grid-cols-2">
            <input className="field" placeholder="CTA text" value={draft.ctaText || ''} onChange={(e) => set({ ctaText: e.target.value })} />
            <input className="field" placeholder="CTA destination (/products)" value={draft.ctaUrl || ''} onChange={(e) => set({ ctaUrl: e.target.value })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <select className="field" value={draft.position} onChange={(e) => set({ position: e.target.value })} aria-label="Position">
              <option value="left">Left edge</option>
              <option value="right">Right edge</option>
            </select>
            <label className="font-sans text-xs text-stone">Desktop width (px)<input type="number" min={120} max={200} className="field" value={draft.desktopWidth} onChange={(e) => set({ desktopWidth: Number(e.target.value) })} /></label>
            <label className="font-sans text-xs text-stone">Mobile width (px)<input type="number" min={90} max={160} className="field" value={draft.mobileWidth} onChange={(e) => set({ mobileWidth: Number(e.target.value) })} /></label>
            <label className="font-sans text-xs text-stone">Priority<input type="number" className="field" value={draft.priority} onChange={(e) => set({ priority: Number(e.target.value) })} /></label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="font-sans text-xs text-stone">Start<input type="datetime-local" className="field" value={draft.startAt?.slice(0, 16) || ''} onChange={(e) => set({ startAt: e.target.value ? new Date(e.target.value).toISOString() : undefined })} /></label>
            <label className="font-sans text-xs text-stone">End<input type="datetime-local" className="field" value={draft.endAt?.slice(0, 16) || ''} onChange={(e) => set({ endAt: e.target.value ? new Date(e.target.value).toISOString() : undefined })} /></label>
            <label className="font-sans text-xs text-stone">Campaign status
              <select className="field" value={draft.status} onChange={(e) => set({ status: e.target.value })} aria-label="Campaign status">
                {['draft', 'scheduled', 'active', 'paused', 'expired'].map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </label>
            <label className="font-sans text-xs text-stone">Display frequency
              <select className="field" value={draft.frequency} onChange={(e) => set({ frequency: e.target.value })} aria-label="Display frequency">
                {[['always', 'Always'], ['once-per-visit', 'Once per visit'], ['once-ever', 'Once (until replaced)']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2 font-sans text-xs text-stone"><input type="checkbox" checked={draft.autoplay} onChange={(e) => set({ autoplay: e.target.checked })} /> Autoplay (muted)</label>
            <label className="flex items-center gap-2 font-sans text-xs text-stone"><input type="checkbox" checked={draft.muted} onChange={(e) => set({ muted: e.target.checked })} /> Start muted</label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input className="field" placeholder="Target pages (comma-separated paths, empty = all)" value={draft.pages.join(', ')} onChange={(e) => set({ pages: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })} />
            <label className="inline-flex items-center gap-2 font-sans text-sm text-charcoal">
              <input type="checkbox" checked={draft.enabled} onChange={(e) => set({ enabled: e.target.checked })} /> Enabled (visible on storefront)
            </label>
          </div>
          <div className="flex gap-2 pt-1">
            <button onClick={save} disabled={saving || !draft.title || !draft.videoUrl} className="btn btn-forest flex-1 disabled:opacity-60">{saving ? 'Saving…' : draft.id ? 'Save changes' : 'Create ad'}</button>
            <button onClick={() => setDraft(null)} className="btn btn-ghost">Cancel</button>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ads.length === 0 && <p className="font-sans text-sm text-stone">No floating video ads yet.</p>}
        {ads.map((a) => (
          <div key={a.id} className="rounded-card border border-border bg-white p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-sans font-medium text-charcoal">{a.title}</p>
                <p className="truncate font-sans text-xs text-stone">{a.videoUrl}</p>
              </div>
              <span className={`rounded-full px-2.5 py-1 font-sans text-xs font-medium ${a.derivedStatus === 'active' ? 'bg-zinc-900/10 text-zinc-800' : a.derivedStatus === 'expired' ? 'bg-rose/40 text-terracotta' : 'bg-stone/10 text-stone'}`}>{(a.derivedStatus || (a.enabled ? 'active' : 'draft')).toUpperCase()}</span>
            </div>
            <p className="mt-2 font-sans text-xs text-stone">{a.position} edge · {a.desktopWidth}px · priority {a.priority}{a.pages.length ? ` · ${a.pages.join(', ')}` : ' · all pages'}</p>
            <div className="mt-3 flex gap-1.5">
              <button onClick={() => setDraft({ ...a })} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 font-sans text-xs hover:bg-zinc-50"><Pencil className="h-3.5 w-3.5" /> Edit</button>
              <button onClick={() => a.id && remove(a.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 font-sans text-xs text-destructive hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
