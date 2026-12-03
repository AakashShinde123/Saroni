'use client';

/**
 * GraphicUrlField — standard admin input for any Cloudinary/image URL slot.
 *
 * Every graphic field in the admin panel should use this so operators always
 * know three things at a glance:
 *   1. the EXPECTED size/ratio for the slot (badge next to the label),
 *   2. a live preview in the exact slot ratio,
 *   3. a visible placeholder when the field is empty or the URL is broken.
 *
 * Images themselves keep living in Cloudinary and are referenced by URL here;
 * the URL persists through the normal DB flow (Setting row / Campaign /
 * FloatingVideoAd / Category.image — whatever the parent form saves).
 */

import { useState } from 'react';
import { Image as ImageIcon, AlertTriangle } from 'lucide-react';

export interface GraphicSlotSpec {
  /** Expected pixel size, e.g. "2400×1400" */
  size: string;
  /** Expected aspect ratio label, e.g. "12:7" */
  ratio: string;
  /** Orientation hint, e.g. "landscape" | "portrait" | "square" */
  orientation?: string;
}

export const SLOTS: Record<string, GraphicSlotSpec> = {
  campaignDesktop: { size: '2400×1400', ratio: '12:7', orientation: 'landscape' },
  campaignMobile: { size: '800×1200', ratio: '2:3', orientation: 'portrait' },
  videoPoster: { size: '1280×720', ratio: '16:9', orientation: 'landscape' },
  categoryImage: { size: '800×800', ratio: '1:1', orientation: 'square' },
  siteLogo: { size: '512×512', ratio: '1:1', orientation: 'square' },
  siteFavicon: { size: '64×64', ratio: '1:1', orientation: 'square' },
};

interface GraphicUrlFieldProps {
  label: string;
  value: string;
  onChange: (next: string) => void;
  slot: GraphicSlotSpec;
  placeholder?: string;
  /** CSS aspect-ratio for the preview box, defaults from orientation */
  previewClassName?: string;
}

export default function GraphicUrlField({
  label,
  value,
  onChange,
  slot,
  placeholder,
  previewClassName,
}: GraphicUrlFieldProps) {
  const [broken, setBroken] = useState(false);
  const previewRatio =
    slot.orientation === 'portrait' ? '2 / 3'
      : slot.orientation === 'landscape' ? '12 / 7'
        : '1 / 1';
  const previewW = slot.orientation === 'portrait' ? 64 : slot.orientation === 'landscape' ? 120 : 88;
  const previewH = slot.orientation === 'portrait' ? 96 : slot.orientation === 'landscape' ? 70 : 88;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        <label className="text-sm font-medium text-zinc-800">{label}</label>
        {/* Size-ratio badge: the small symbol next to every graphic layout */}
        <span
          className="inline-flex items-center gap-1 rounded-full bg-zinc-100 border border-zinc-200 px-2 py-0.5 text-[11px] font-medium text-zinc-600"
          title={`Upload art of about ${slot.size}px (${slot.ratio}, ${slot.orientation}). The preview box shows the same ratio.`}
        >
          <ImageIcon className="w-3 h-3 text-indigo-500" aria-hidden="true" />
          {slot.size} · {slot.ratio} · {slot.orientation}
        </span>
      </div>

      <div className="flex items-start gap-3">
        {/* Live preview in slot ratio, with placeholder fallback */}
        <div
          className={`relative flex-shrink-0 overflow-hidden rounded-lg border bg-zinc-100 ${broken || !value ? 'border-dashed border-zinc-300' : 'border-zinc-200'} ${previewClassName ?? ''}`}
          style={{ width: previewW, height: previewH, aspectRatio: previewRatio }}
        >
          {value && !broken ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt={`${label} preview`}
              className="w-full h-full object-cover"
              onError={() => setBroken(true)}
              onLoad={() => setBroken(false)}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-zinc-400">
              <ImageIcon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[10px] font-medium text-center leading-tight px-1">
                {placeholder ?? 'Placeholder shows on store'}
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          <input
            type="url"
            value={value}
            onChange={(e) => { setBroken(false); onChange(e.target.value); }}
            placeholder="https://res.cloudinary.com/…"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          {broken && (
            <p className="flex items-center gap-1 text-xs text-amber-600">
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              URL did not load — check the Cloudinary link. The store falls back to the placeholder.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
