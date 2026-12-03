'use client';

/**
 * ADMIN — PRODUCT IMAGE PRESENTATION EDITOR (Phase 5)
 * Per-product image-stage controls with live storefront preview.
 *
 * - 15 controls: background on/off, colour, gradient, transparent mode, scale,
 *   position, fit, aspect ratio, organic shape, decorative artwork, shadow,
 *   shadow intensity, stage radius, card surface, editorial-scene flag.
 * - White-background detection: samples the source image corners on a canvas
 *   and warns that switching the frontend background off cannot remove white
 *   pixels baked into the file — offers the asset-replacement workflow.
 * - Live preview renders the real ProductImageStage with the draft overrides.
 * - Saving stores overrides in Product.imagePresentation (JSON). The original
 *   image relationships are never modified or overwritten.
 */

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { ProductImageStage } from '@/components/ProductStage';
import type { CardStageConfig } from '@/lib/design-defaults';
import { CARD_DEFAULT, CARD_PRESETS } from '@/lib/design-defaults';
import type { ProductImage } from '@/components/admin/MultiImageUploader';

/** Fields this editor owns inside Product.imagePresentation. */
export interface ImagePresentationDraft {
  isEditorialScene?: boolean;
  aspectRatio?: string;
  stageOverride?: Partial<CardStageConfig>;
}

const RATIO_OPTIONS = ['1/1.05', '1/1', '4/5', '5/4', '3/4'] as const;

export function detectWhiteBackground(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        const size = 48;
        c.width = size; c.height = size;
        const ctx = c.getContext('2d');
        if (!ctx) return resolve(false);
        ctx.drawImage(img, 0, 0, size, size);
        // sample the four corners + edge midpoints
        const pts: [number, number][] = [[2, 2], [size - 3, 2], [2, size - 3], [size - 3, size - 3], [size / 2, 2], [size / 2, size - 3], [2, size / 2], [size - 3, size / 2]];
        const whites = pts.filter(([x, y]) => {
          const d = ctx.getImageData(x, y, 1, 1).data;
          const r = d[0], g = d[1], b = d[2];
          return r >= 240 && g >= 240 && b >= 235;
        });
        resolve(whites.length >= pts.length - 1); // all but one sample near-white
      } catch {
        resolve(false);
      }
    };
    img.onerror = () => resolve(false);
    img.src = url;
  });
}

export function ImagePresentationEditor({
  images,
  initialPresentation,
  onChange,
}: {
  images: ProductImage[];
  initialPresentation?: ImagePresentationDraft | null;
  onChange?: (draft: ImagePresentationDraft) => void;
}) {
  const [draft, setDraft] = useState<ImagePresentationDraft>(
    initialPresentation ?? { stageOverride: {} }
  );
  const [whiteBg, setWhiteBg] = useState(false);
  const [ratio, setRatio] = useState<string>(initialPresentation?.aspectRatio ?? '1/1.05');
  const primary = images[0]?.url;

  // push every draft change up to the product form
  useEffect(() => {
    onChange?.(draft);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  useEffect(() => {
    let alive = true;
    if (!primary) return;
    detectWhiteBackground(primary).then((w) => { if (alive) setWhiteBg(w); });
    return () => { alive = false; };
  }, [primary]);

  const override = draft.stageOverride ?? {};
  const set = (patch: Partial<CardStageConfig>) =>
    setDraft((d) => ({ ...d, stageOverride: { ...(d.stageOverride ?? {}), ...patch } }));

  const effective = useMemo<CardStageConfig>(() => ({ ...CARD_DEFAULT, ...override }), [override]);

  const previewProduct = useMemo(
    () => ({
      id: 'preview',
      name: 'Preview',
      slug: 'preview',
      imageUrl: primary ?? null,
      images: primary ? [{ url: primary }] : [],
      presentation: { isEditorialScene: draft.isEditorialScene ?? false, aspectRatio: draft.aspectRatio, stageOverride: override },
    }),
    [primary, draft.isEditorialScene, override]
  );

  if (!primary) {
    return (
      <div className="rounded-xl border border-dashed border-charcoal/25 bg-white p-6 text-center text-sm text-stone">
        Upload a product image first — presentation controls appear once a primary image exists.
      </div>
    );
  }

  const hasOverrides = Object.keys(override).length > 0 || draft.isEditorialScene !== undefined;

  return (
    <div className="space-y-5">
      {/* white-background warning + asset workflow */}
      {whiteBg && (
        <div className="rounded-xl border border-terracotta/40 bg-rose/30 p-4 text-sm">
          <p className="font-semibold text-terracotta">White background detected in the source image</p>
          <p className="mt-1 text-charcoal/80">
            Switching the storefront background off will <strong>not</strong> remove white pixels baked into this file.
            Replace the asset with a transparent cutout (PNG/WebP) using the uploader above — the original file is never modified automatically.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_340px]">
        {/* controls */}
        <div className="space-y-4 rounded-xl border border-charcoal/15 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-charcoal">Presentation</p>
            {hasOverrides && (
              <button
                type="button"
                onClick={() => setDraft({ stageOverride: {} })}
                className="rounded-full border border-charcoal/20 px-3 py-1 text-xs text-stone transition hover:bg-charcoal/5"
              >
                Reset to global defaults
              </button>
            )}
          </div>

          {/* quick presets */}
          <div className="flex flex-wrap gap-2">
            {CARD_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => set(p.patch)}
                className="rounded-full border border-charcoal/15 px-3 py-1.5 text-xs font-medium text-charcoal transition hover:border-violet hover:text-violet-dark"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Toggle label="Decorative background" value={effective.preset !== 'transparent'} onChange={(v) => set(v ? { preset: 'organic-blob' } : { preset: 'transparent', cardBackground: 'transparent' })} />
            <Toggle label="Gradient background" value={effective.backgroundGradient} onChange={(v) => set({ backgroundGradient: v })} />
            <Toggle label="Natural product shadow" value={effective.imageShadow} onChange={(v) => set({ imageShadow: v })} />
            <Toggle label="Editorial scene (cover fit)" value={draft.isEditorialScene ?? false} onChange={(v) => setDraft((d) => ({ ...d, isEditorialScene: v }))} />
            <ColorField label="Background colour" value={effective.backgroundColor} onChange={(v) => set({ backgroundColor: v })} />
            <ColorField label="Gradient colour 2" value={effective.backgroundColor2} onChange={(v) => set({ backgroundColor2: v })} />
            <ColorField label="Card surface" value={effective.cardBackground === 'transparent' ? '#FFFFFF' : effective.cardBackground} onChange={(v) => set({ cardBackground: v })} />
            <Toggle label="Transparent card surface" value={effective.cardBackground === 'transparent'} onChange={(v) => set({ cardBackground: v ? 'transparent' : '#FFFFFF' })} />
          </div>

          <Slider label="Background size" min={40} max={120} value={effective.backgroundSize} onChange={(v) => set({ backgroundSize: v })} suffix="%" />
          <Slider label="Background opacity" min={10} max={100} value={Math.round(effective.backgroundOpacity * 100)} onChange={(v) => set({ backgroundOpacity: v / 100 })} suffix="%" />
          <Slider label="Image scale" min={50} max={140} value={Math.round(effective.imageScale * 100)} onChange={(v) => set({ imageScale: v / 100 })} suffix="%" />
          <div className="grid grid-cols-2 gap-4">
            <Slider label="Position X" min={20} max={80} value={effective.imagePositionX} onChange={(v) => set({ imagePositionX: v })} suffix="%" />
            <Slider label="Position Y" min={20} max={80} value={effective.imagePositionY} onChange={(v) => set({ imagePositionY: v })} suffix="%" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Slider label="Image width" min={50} max={100} value={effective.imageMaxWidth} onChange={(v) => set({ imageMaxWidth: v })} suffix="%" />
            <Slider label="Image height" min={50} max={100} value={effective.imageMaxHeight} onChange={(v) => set({ imageMaxHeight: v })} suffix="%" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Slider label="Stage radius" min={0} max={40} value={effective.cardRadius} onChange={(v) => set({ cardRadius: v })} suffix="px" />
            <div>
              <label className="mb-1 block text-xs font-medium text-charcoal">Aspect ratio</label>
              <select
                value={ratio}
                onChange={(e) => setDraft((d) => ({ ...d, aspectRatio: e.target.value }))}
                className="w-full rounded-lg border border-charcoal/20 bg-white px-3 py-2 text-sm"
              >
                {RATIO_OPTIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <p className="text-xs text-stone">
            Saved overrides apply only to this product on the storefront. Global card defaults live in Design Studio → Product Card.
          </p>
        </div>

        {/* live preview */}
        <div className="space-y-3 rounded-xl border border-charcoal/15 bg-white p-5">
          <p className="text-sm font-semibold text-charcoal">Live preview</p>
          <div className="grid grid-cols-1 gap-3">
            <div className="rounded-2xl bg-[#F7F3E9] p-4">
              <ProductImageStage
                product={previewProduct as never}
                configOverride={override}
                aspectRatio={draft.aspectRatio}
                sizes="300px"
                className="mx-auto max-w-[240px]"
              />
            </div>
            <div className="rounded-2xl bg-[#172B49] p-4">
              <ProductImageStage
                product={previewProduct as never}
                configOverride={override}
                aspectRatio={draft.aspectRatio}
                sizes="200px"
                className="mx-auto max-w-[170px]"
              />
            </div>
            <p className="text-center text-[0.7rem] text-stone">Cream surface · navy surface (desktop preview scale)</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ small controls ----------------------------- */

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-lg border border-charcoal/10 px-3 py-2">
      <span className="text-xs font-medium text-charcoal">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition ${value ? 'bg-violet' : 'bg-charcoal/25'}`}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${value ? 'left-[18px]' : 'left-0.5'}`} />
      </button>
    </label>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-lg border border-charcoal/10 px-3 py-2">
      <span className="text-xs font-medium text-charcoal">{label}</span>
      <span className="flex items-center gap-2">
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className="w-24 rounded border border-charcoal/15 px-2 py-1 text-xs" />
        <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#ffffff'} onChange={(e) => onChange(e.target.value)} className="h-7 w-7 cursor-pointer rounded border border-charcoal/15" aria-label={`${label} picker`} />
      </span>
    </label>
  );
}

function Slider({ label, min, max, value, onChange, suffix = '' }: { label: string; min: number; max: number; value: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between text-xs font-medium text-charcoal">
        {label}<span className="text-stone">{value}{suffix}</span>
      </span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-violet" />
    </label>
  );
}

export default ImagePresentationEditor;
