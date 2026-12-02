'use client';

/**
 * CollectionHero (spec V2 §3.1/§4) — premium editorial composition for the top
 * of Shop and Category pages. Left: eyebrow, serif title, description, count.
 * Right: layered organic/botanical composition keyed to the category palette.
 * The curved section transition connects naturally into the artwork instead of
 * sitting as a bare shape.
 */
import Link from 'next/link';
import { OrganicBlob, BotanicalMask } from '@/components/organic';

export interface CollectionHeroPalette {
  bg: string;
  blob: string;
  accent: string;
  text: string;
}

/** Category-keyed palettes (spec V2 §4). Extend as categories grow. */
export const CATEGORY_PALETTES: Record<string, CollectionHeroPalette> = {
  'skin-care': { bg: '#FDF0EE', blob: '#F6C9C4', accent: '#B4552D', text: '#5C2B22' },
  'hair-care': { bg: '#EEF3EA', blob: '#C3D6BC', accent: '#3E6B4F', text: '#26402F' },
  'general-health': { bg: '#EAF5EC', blob: '#BFE0C8', accent: '#2F7A4D', text: '#1F4530' },
  'pain-relief': { bg: '#FDF6E7', blob: '#F2DFAE', accent: '#A67C1B', text: '#5C461A' },
  'sexual-health': { bg: '#F3EFF6', blob: '#D9CCE8', accent: '#6B4E8E', text: '#3A2B52' },
  'muscle-care': { bg: '#F2F0E6', blob: '#D8D4B8', accent: '#6E7B3A', text: '#3C4423' },
  default: { bg: '#FAF6EB', blob: '#CFE3D4', accent: '#2F5D46', text: '#1E3A2F' },
};

export function paletteForSlug(slug?: string | null): CollectionHeroPalette {
  if (!slug) return CATEGORY_PALETTES.default;
  return CATEGORY_PALETTES[slug.toLowerCase()] || CATEGORY_PALETTES.default;
}

interface CollectionHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  count?: number;
  ctaText?: string;
  ctaHref?: string;
  palette?: CollectionHeroPalette;
  graphicSlot?: React.ReactNode;
}

export default function CollectionHero({ eyebrow, title, description, count, ctaText, ctaHref, palette = CATEGORY_PALETTES.default, graphicSlot }: CollectionHeroProps) {
  return (
    <section className="relative overflow-hidden" style={{ background: palette.bg }}>
      {/* layered organic composition (right) */}
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 lg:block" aria-hidden>
        <OrganicBlob className="absolute -right-16 top-6 h-72 w-72" color={palette.blob} opacity={0.7} animate={false} />
        <OrganicBlob className="absolute right-24 bottom-0 h-56 w-56" color={palette.blob} opacity={0.5} animate={false} />
        {graphicSlot ?? (
          <BotanicalMask shape="dome" tint={palette.blob} className="absolute right-10 top-8 h-72 w-72 rotate-3 opacity-90">
            <span className="grid h-full w-full place-items-center font-serif text-5xl" style={{ color: palette.accent }}>
              ✻
            </span>
          </BotanicalMask>
        )}
      </div>

      <div className="container-page relative grid gap-8 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
        <div className="max-w-xl">
          <p className="eyebrow" style={{ color: palette.accent }}>
            {eyebrow}
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium leading-[1.08] sm:text-5xl" style={{ color: palette.text }}>
            {title}
          </h1>
          {description && <p className="mt-4 font-sans text-[15px] leading-relaxed" style={{ color: `${palette.text}CC` }}>{description}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            {typeof count === 'number' && (
              <span className="rounded-full bg-white/70 px-3.5 py-1.5 font-sans text-xs font-semibold" style={{ color: palette.accent }}>
                {count} product{count === 1 ? '' : 's'}
              </span>
            )}
            {ctaText && ctaHref && (
              <Link href={ctaHref} className="btn btn-forest">
                {ctaText}
              </Link>
            )}
          </div>
        </div>
        {/* mobile: compact decorative echo of the desktop composition */}
        <div className="relative h-24 w-full self-end lg:hidden" aria-hidden>
          <div className="absolute right-6 top-0 h-24 w-40 rounded-t-full opacity-70" style={{ background: palette.blob }} />
        </div>
      </div>
    </section>
  );
}
