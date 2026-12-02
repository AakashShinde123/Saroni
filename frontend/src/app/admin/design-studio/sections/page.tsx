'use client';

/**
 * SARONI DESIGN STUDIO — Section Graphics
 * Manage section artwork + its presentation: pick any graphic slot (hero,
 * campaign, brand story…), replace the artwork file, and tune how it sits
 * inside the section (scale, vertical position, fit, overlay opacity,
 * background tint). Draft → preview → publish per slot. The storefront's
 * Graphic/OrganicImageFrame components read these published styles.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Loader2, Layers, RotateCcw, Save, Upload, X } from 'lucide-react';
import { designApi, type RevisionRow } from '@/lib/designApi';

interface SectionStyle {
  overlayOpacity: number;
  backgroundTint: string | null;
  imageScale: number;
  imagePositionY: number;
  fit: 'cover' | 'contain';
}

const SECTION_DEFAULT: SectionStyle = { overlayOpacity: 0.35, backgroundTint: null, imageScale: 1, imagePositionY: 50, fit: 'cover' };

interface Slot { id: string; path: string; section: string; w: number; h: number; fit: string }

export default function SectionGraphicsPage() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [active, setActive] = useState<Slot | null>(null);
  const [cfg, setCfg] = useState<SectionStyle>(SECTION_DEFAULT);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState<Record<string, { version: number }>>({});
  const [revisions, setRevisions] = useState<RevisionRow[]>([]);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [cloudinaryLive, setCloudinaryLive] = useState<boolean | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const media = await fetch('/api/v1/media', { headers: { Accept: 'application/json' } }).then((r) => r.json());
      const reg: Slot[] = (media?.registry || []).map((a: any) => ({ id: a.id, path: a.path, section: a.section, w: a.w, h: a.h, fit: a.fit }));
      setSlots(reg);
      setCloudinaryLive(Boolean((await fetch('/api/v1/media/status').then((r) => r.json()))?.cloudinary));
      const conf = await designApi.getConfig('section');
      const pubMap: Record<string, { version: number }> = {};
      for (const row of conf.configs?.filter((c: any) => c.status === 'PUBLISHED') || []) pubMap[row.key] = { version: row.version };
      setPublished(pubMap);
      if (!active && reg.length) pick(reg[0]);
    } catch (e: any) { setToast({ kind: 'err', text: e?.message || 'Failed to load sections.' }); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pick = async (slot: Slot) => {
    setActive(slot);
    try {
      const conf = await designApi.getConfig('section');
      const draft = conf.configs?.find((c: any) => c.status === 'DRAFT' && c.key === slot.id);
      const pub = conf.configs?.find((c: any) => c.status === 'PUBLISHED' && c.key === slot.id);
      setCfg({ ...SECTION_DEFAULT, ...(pub?.data || {}), ...(draft?.data || {}), fit: (slot.fit as any) || 'cover' });
      setDirty(false);
      const revs = await designApi.revisions('section', slot.id);
      setRevisions(revs.revisions || []);
    } catch { setCfg({ ...SECTION_DEFAULT, fit: (slot.fit as any) || 'cover' }); }
  };

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 5000); return () => clearTimeout(t); }, [toast]);

  const saveDraft = async () => {
    if (!active) return;
    setSaving(true);
    try {
      await designApi.saveDraft('section', active.id, cfg);
      setToast({ kind: 'ok', text: `${active.id} section style saved as draft.` });
      setDirty(false);
    } catch (e: any) { setToast({ kind: 'err', text: e?.message || 'Save failed.' }); }
    finally { setSaving(false); }
  };

  const publish = async () => {
    if (!active) return;
    setPublishing(true);
    try {
      await designApi.saveDraft('section', active.id, cfg);
      const r = await designApi.publish('section', active.id, 'Section graphics');
      setToast({ kind: 'ok', text: `Published ${active.id} v${r.version}.` });
      setDirty(false);
      load();
    } catch (e: any) { setToast({ kind: 'err', text: e?.message || 'Publish failed.' }); }
    finally { setPublishing(false); }
  };

  const uploadArt = async (file: File) => {
    if (!active) return;
    try {
      const form = new FormData();
      form.append('image', file);
      const res = await fetch(`/api/v1/media/admin/${active.id}`, { method: 'PUT', headers: { Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}` }, body: form });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Upload rejected');
      setToast({ kind: 'ok', text: `${active.id} artwork replaced.` });
      load();
    } catch (e: any) { setToast({ kind: 'err', text: e?.message || 'Upload failed.' }); }
  };

  const rollback = async (version: number) => {
    if (!active) return;
    try {
      await designApi.rollback('section', active.id, version);
      setToast({ kind: 'ok', text: `Restored ${active.id} to v${version}.` });
      load(); pick(active);
    } catch (e: any) { setToast({ kind: 'err', text: e?.message || 'Rollback failed.' }); }
  };

  const groups = slots.reduce<Record<string, Slot[]>>((acc, s) => {
    (acc[s.section] ||= []).push(s);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gray-50">
      {toast && (
        <div className={`fixed right-6 top-6 z-50 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm shadow-lg ${toast.kind === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
          {toast.kind === 'ok' ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />} {toast.text}
        </div>
      )}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) uploadArt(f); }} />

      <div className="border-b border-gray-200 bg-white px-6 py-5">
        <h1 className="flex items-center gap-2.5 text-2xl font-bold text-gray-900"><Layers className="h-6 w-6 text-emerald-700" /> Section Graphics</h1>
        <p className="mt-1 text-sm text-gray-500">Section artwork and its presentation — scale, position, fit, overlay. Published styles apply to the live section immediately.</p>
      </div>

      <div className="grid gap-6 p-6 lg:grid-cols-[320px_1fr]">
        {/* slot picker */}
        <div className="space-y-4">
          {Object.entries(groups).map(([section, list]) => (
            <div key={section} className="rounded-2xl border border-gray-200 bg-white p-4">
              <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-400">{section}</h2>
              <div className="space-y-1">
                {list.map((s) => (
                  <button key={s.id} onClick={() => pick(s)}
                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition ${active?.id === s.id ? 'bg-emerald-50 text-emerald-800' : 'text-gray-600 hover:bg-gray-50'}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.path} alt="" className="h-8 w-8 rounded object-cover" />
                    <span className="flex-1 truncate font-mono">{s.id}</span>
                    {published[s.id] && <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[0.6rem] text-white">v{published[s.id].version}</span>}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* editor */}
        {active ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-gray-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-bold text-gray-900">{active.id}</p>
                  <p className="text-xs text-gray-400">{active.section} · target {active.w}×{active.h} ({(active.w / active.h).toFixed(2)}:1)</p>
                </div>
                <button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-xs font-semibold text-white hover:bg-gray-800">
                  <Upload className="h-3.5 w-3.5" /> Replace artwork
                </button>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 flex justify-between text-xs font-semibold text-gray-600">Image scale <span className="font-mono text-gray-400">{cfg.imageScale.toFixed(2)}×</span></span>
                  <input type="range" min={0.6} max={1.6} step={0.05} value={cfg.imageScale} onChange={(e) => { setCfg({ ...cfg, imageScale: Number(e.target.value) }); setDirty(true); }} className="w-full accent-emerald-700" />
                </label>
                <label className="block">
                  <span className="mb-1 flex justify-between text-xs font-semibold text-gray-600">Vertical position <span className="font-mono text-gray-400">{cfg.imagePositionY}%</span></span>
                  <input type="range" min={0} max={100} value={cfg.imagePositionY} onChange={(e) => { setCfg({ ...cfg, imagePositionY: Number(e.target.value) }); setDirty(true); }} className="w-full accent-emerald-700" />
                </label>
                <label className="block">
                  <span className="mb-1 flex justify-between text-xs font-semibold text-gray-600">Overlay opacity <span className="font-mono text-gray-400">{cfg.overlayOpacity.toFixed(2)}</span></span>
                  <input type="range" min={0} max={1} step={0.05} value={cfg.overlayOpacity} onChange={(e) => { setCfg({ ...cfg, overlayOpacity: Number(e.target.value) }); setDirty(true); }} className="w-full accent-emerald-700" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-gray-600">Fit</span>
                  <select value={cfg.fit} onChange={(e) => { setCfg({ ...cfg, fit: e.target.value as any }); setDirty(true); }} className="w-full rounded border border-gray-300 px-2 py-1.5 text-xs outline-none focus:border-emerald-600">
                    <option value="cover">cover — fill the section (crops edges)</option>
                    <option value="contain">contain — show everything</option>
                  </select>
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs font-semibold text-gray-600">Background tint behind artwork</span>
                  <span className="flex items-center gap-2">
                    <input type="color" value={cfg.backgroundTint && /^#[0-9a-fA-F]{6}$/.test(cfg.backgroundTint) ? cfg.backgroundTint : '#ffffff'}
                      onChange={(e) => { setCfg({ ...cfg, backgroundTint: e.target.value }); setDirty(true); }} className="h-8 w-12 cursor-pointer rounded border border-gray-300" />
                    <button onClick={() => { setCfg({ ...cfg, backgroundTint: null }); setDirty(true); }} className="rounded border border-gray-300 px-2 py-1.5 text-xs text-gray-500">None</button>
                    {cfg.backgroundTint && <span className="font-mono text-xs text-gray-500">{cfg.backgroundTint}</span>}
                  </span>
                </label>
              </div>

              {/* preview */}
              <div className="mt-5 overflow-hidden rounded-xl" style={{ background: cfg.backgroundTint ?? 'rgb(var(--saroni-mint))' }}>
                <div className="relative aspect-[2/1] w-full overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={active.path} alt={active.id}
                    className={`absolute left-1/2 w-full -translate-x-1/2 ${cfg.fit === 'cover' ? 'h-full object-cover' : 'h-full object-contain'}`}
                    style={{ transform: `translate(-50%, -50%) scale(${cfg.imageScale})`, top: `${cfg.imagePositionY}%`, objectPosition: `center ${cfg.imagePositionY}%` }} />
                  <div className="absolute inset-0" style={{ background: `rgba(10,36,27,${cfg.overlayOpacity})` }} />
                  <div className="absolute bottom-4 left-6">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne">Section preview</p>
                    <p className="font-serif text-2xl text-white">Section artwork composition</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <button onClick={saveDraft} disabled={saving} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save draft
                </button>
                <button onClick={publish} disabled={publishing} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">
                  {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Publish
                </button>
                {dirty && <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">Unsaved draft</span>}
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-400">Version history — {active.id}</h2>
              {revisions.length === 0 && <p className="text-xs text-gray-400">No published section styles yet.</p>}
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
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center rounded-2xl border border-dashed py-24 text-gray-400">Select a section artwork to manage…</div>
        )}
      </div>
    </div>
  );
}
