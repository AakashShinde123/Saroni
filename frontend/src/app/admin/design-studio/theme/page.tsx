'use client';

/**
 * SARONI DESIGN STUDIO — Brand Theme
 * Manage the Saroni color tokens (deep forest, botanical green, ivory, mint,
 * champagne gold, terracotta…). Colors map to CSS variables, so publishing a
 * theme rethemes the whole site at runtime — no rebuild. Includes a full-page
 * preview (draft vs published), saved palettes, version history + rollback.
 */

import { useCallback, useEffect, useState } from 'react';
import { Check, Loader2, Palette, RotateCcw, Save, X } from 'lucide-react';
import { designApi, type RevisionRow } from '@/lib/designApi';
import { THEME_VAR, hexToRgbChannels, type ThemeColors } from '@/lib/design-defaults';

/** Shipped palette presets (offered before any theme is published) */
const SHIPPED_PALETTES: { name: string; colors: Partial<ThemeColors> }[] = [
  { name: 'Saroni Signature (Option A · Botanical Luxury)', colors: { forest: '#0F3527', botanical: '#2E7D5B', ivory: '#FAF6EB', mint: '#DCF0E1', sage: '#B7CBA9', champagne: '#E0C37E', terracotta: '#C4693F', charcoal: '#1F2620' } },
  { name: 'Editorial Wellness (Option B)', colors: { forest: '#3E3E2C', botanical: '#5B6B46', ivory: '#FAF3E8', mint: '#EAE4D4', sage: '#C9C2A8', champagne: '#D9B98A', terracotta: '#B97356', charcoal: '#2B2A24' } },
  { name: 'Botanical Science (Option C)', colors: { forest: '#0E2E2A', botanical: '#22716A', ivory: '#F8F7F2', mint: '#DFF2EC', sage: '#AECBC2', champagne: '#DFC584', terracotta: '#C4693F', charcoal: '#1E2826' } },
];

const COLOR_LABELS: Record<keyof ThemeColors, string> = {
  forest: 'Forest (primary / headings)',
  forestLight: 'Forest light (hover)',
  forestDark: 'Forest dark (footer)',
  forestPale: 'Forest pale (tints)',
  botanical: 'Botanical green (accents)',
  ivory: 'Ivory (page background)',
  mint: 'Mint (section background)',
  sage: 'Sage (organic shapes)',
  champagne: 'Champagne gold (badges)',
  goldLight: 'Gold light',
  goldDark: 'Gold dark',
  turmeric: 'Turmeric (highlights)',
  rose: 'Rose (soft accents)',
  terracotta: 'Terracotta (warm accent)',
  teal: 'Teal',
  lavender: 'Lavender',
  charcoal: 'Charcoal (body text)',
  bark: 'Bark brown',
};

export default function BrandThemePage() {
  const [colors, setColors] = useState<ThemeColors>({
    forest: '#0F3527', forestLight: '#1D5C42', forestDark: '#0A241B', forestPale: '#DCE9DA',
    botanical: '#2E7D5B', ivory: '#FAF6EB', mint: '#DCF0E1', sage: '#B7CBA9',
    champagne: '#E0C37E', goldLight: '#F2E2AE', goldDark: '#B9902F', turmeric: '#D9A441',
    rose: '#ECC9C4', terracotta: '#C4693F', teal: '#6FB5AC', lavender: '#DFD8F4',
    charcoal: '#1F2620', bark: '#7A5530',
  });
  const [palettes, setPalettes] = useState<{ name: string; colors: Partial<ThemeColors> }[]>(SHIPPED_PALETTES);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState<{ version: number; updatedBy?: string } | null>(null);
  const [revisions, setRevisions] = useState<RevisionRow[]>([]);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [previewWholeSite, setPreviewWholeSite] = useState(false);

  const load = useCallback(async () => {
    try {
      const [conf, revs] = await Promise.all([
        designApi.getConfig('theme'),
        designApi.revisions('theme', 'global'),
      ]);
      const draft = conf.configs?.find((c: any) => c.status === 'DRAFT');
      const pub = conf.configs?.find((c: any) => c.status === 'PUBLISHED');
      const merged = { ...colors, ...((pub?.data as any)?.colors || {}), ...((draft?.data as any)?.colors || {}) };
      setColors(merged);
      setPalettes(((draft?.data as any)?.palettes || (pub?.data as any)?.palettes || SHIPPED_PALETTES));
      setPublished(pub ? { version: pub.version, updatedBy: pub.updatedBy ?? undefined } : null);
      setRevisions(revs.revisions || []);
      setDirty(false);
    } catch (e: any) { setToast({ kind: 'err', text: e?.message || 'Failed to load theme.' }); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 5000); return () => clearTimeout(t); }, [toast]);

  // scoped preview: CSS vars on a wrapper
  const previewVars = Object.fromEntries(
    Object.entries(THEME_VAR).map(([k, v]) => [v, hexToRgbChannels((colors as any)[k] ?? '#0F3527')]),
  ) as React.CSSProperties;

  const previewWhole = () => {
    if (typeof document === 'undefined') return;
    const style = document.documentElement.style;
    for (const [k, v] of Object.entries(THEME_VAR)) {
      const hex = (colors as any)[k];
      if (hex) style.setProperty(v, hexToRgbChannels(hex));
    }
    setPreviewWholeSite(true);
  };

  const revertWholePreview = () => {
    if (typeof document === 'undefined' || !previewWholeSite) return;
    // reload restores :root defaults cleanly
    window.location.reload();
  };

  const applyPalette = (p: { name: string; colors: Partial<ThemeColors> }) => {
    setColors((c) => ({ ...c, ...p.colors }));
    setDirty(true);
  };

  const saveDraft = async () => {
    setSaving(true);
    try {
      await designApi.saveDraft('theme', 'global', { colors, palettes });
      setToast({ kind: 'ok', text: 'Theme draft saved — preview it, then publish to retheme the live site.' });
      setDirty(false);
    } catch (e: any) { setToast({ kind: 'err', text: e?.message || 'Save failed.' }); }
    finally { setSaving(false); }
  };

  const publish = async () => {
    setPublishing(true);
    try {
      await designApi.saveDraft('theme', 'global', { colors, palettes });
      const r = await designApi.publish('theme', 'global', 'Brand theme update');
      setToast({ kind: 'ok', text: `Published v${r.version} — the storefront now uses this palette.` });
      setDirty(false);
      load();
    } catch (e: any) { setToast({ kind: 'err', text: e?.message || 'Publish failed.' }); }
    finally { setPublishing(false); }
  };

  const rollback = async (version: number) => {
    if (!window.confirm(`Restore theme to v${version}?`)) return;
    try {
      await designApi.rollback('theme', 'global', version);
      setToast({ kind: 'ok', text: `Restored v${version}.` });
      load();
    } catch (e: any) { setToast({ kind: 'err', text: e?.message || 'Rollback failed.' }); }
  };

  return (
    <div className="min-h-screen bg-gray-50" style={previewVars}>
      {toast && (
        <div className={`fixed right-6 top-6 z-50 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm shadow-lg ${toast.kind === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
          {toast.kind === 'ok' ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />} {toast.text}
        </div>
      )}

      <div className="border-b border-gray-200 bg-white px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2.5 text-2xl font-bold text-gray-900"><Palette className="h-6 w-6 text-emerald-700" /> Brand Theme</h1>
            <p className="mt-1 text-sm text-gray-500">Saroni brand colors as design tokens. Publishing rethemes the whole site instantly (CSS variables, no rebuild).</p>
          </div>
          <div className="flex items-center gap-3">
            {published && <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600">Live: v{published.version}</span>}
            {dirty && <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">Unsaved draft</span>}
            <button onClick={saveDraft} disabled={saving} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save draft
            </button>
            <button onClick={publish} disabled={publishing} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">
              {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Publish
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 p-6 lg:grid-cols-[400px_1fr]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-400">Saved palettes</h2>
            <div className="space-y-2">
              {palettes.map((p) => (
                <button key={p.name} onClick={() => applyPalette(p)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-gray-200 px-3 py-2.5 text-left transition hover:border-emerald-400 hover:bg-emerald-50/40">
                  <span className="text-xs font-semibold text-gray-700">{p.name}</span>
                  <span className="flex gap-1">
                    {Object.values(p.colors).slice(0, 6).map((hex, i) => (
                      <span key={i} className="h-5 w-5 rounded-full border border-black/10" style={{ background: hex }} />
                    ))}
                  </span>
                </button>
              ))}
              {palettes.length === 0 && <p className="text-xs text-gray-400">No saved palettes yet.</p>}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-400">Brand colors</h2>
            {(Object.keys(COLOR_LABELS) as (keyof ThemeColors)[]).map((k) => (
              <label key={k} className="flex items-center justify-between gap-3 py-1.5">
                <span className="text-xs font-semibold text-gray-600">{COLOR_LABELS[k]}</span>
                <span className="flex items-center gap-2">
                  <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(colors[k]) ? colors[k] : '#ffffff'}
                    onChange={(e) => { setColors((c) => ({ ...c, [k]: e.target.value })); setDirty(true); }}
                    className="h-7 w-9 cursor-pointer rounded border border-gray-300" />
                  <input value={colors[k]} onChange={(e) => { setColors((c) => ({ ...c, [k]: e.target.value })); setDirty(true); }}
                    className="w-24 rounded border border-gray-300 px-2 py-1 font-mono text-xs outline-none focus:border-emerald-600" />
                </span>
              </label>
            ))}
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

        {/* preview */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide text-gray-400">Palette preview</h2>
            {!previewWholeSite ? (
              <button onClick={previewWhole} className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50">
                Preview on the whole admin page
              </button>
            ) : (
              <button onClick={revertWholePreview} className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                Preview active — reload to reset
              </button>
            )}
          </div>

          {/* sandbox preview uses the draft palette via scoped CSS vars */}
          <div style={previewVars} className="space-y-6 rounded-xl bg-gray-50 p-8">
            <div className="rounded-2xl p-8 text-center" style={{ background: 'rgb(var(--saroni-mint))' }}>
              <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: 'rgb(var(--saroni-botanical))' }}>Botanical science · daily rituals</p>
              <h3 className="mt-3 font-serif text-3xl" style={{ color: 'rgb(var(--saroni-forest))' }}>Where botanicals meet modern wellness</h3>
              <div className="mt-5 flex justify-center gap-3">
                <button className="rounded-full px-5 py-2.5 text-sm font-semibold text-white" style={{ background: 'rgb(var(--saroni-forest))' }}>Shop all products</button>
                <button className="rounded-full border px-5 py-2.5 text-sm font-semibold" style={{ borderColor: 'rgb(var(--saroni-forest))', color: 'rgb(var(--saroni-forest))' }}>Explore ingredients</button>
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              {[
                { name: 'Blush Circle', bg: colors.rose },
                { name: 'Sage Circle', bg: colors.sage },
                { name: 'Gold Badge', bg: colors.champagne },
                { name: 'Mint Tile', bg: colors.mint },
              ].map((s) => (
                <div key={s.name} className="flex-1 rounded-2xl bg-white p-4 shadow-sm" style={{ minWidth: 160 }}>
                  <div className="mx-auto flex aspect-square w-3/4 items-center justify-center rounded-full" style={{ background: s.bg }}>
                    <span className="rounded-lg px-3 py-1.5 text-xs font-bold text-white" style={{ background: 'rgb(var(--saroni-forest))' }}>Saroni</span>
                  </div>
                  <p className="mt-3 text-center text-xs font-semibold text-gray-500">{s.name}</p>
                </div>
              ))}
            </div>
            <div className="rounded-2xl p-6 text-white" style={{ background: 'linear-gradient(115deg, rgb(var(--saroni-forest)) 0%, rgb(var(--saroni-forest-dark)) 100%)' }}>
              <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: 'rgb(var(--saroni-champagne))' }}>Featured · The daily ritual</p>
              <p className="mt-2 font-serif text-2xl">Deep-green campaign band with gold accents</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
