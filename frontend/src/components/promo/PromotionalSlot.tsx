'use client';

/**
 * PromotionalSlot (spec V2 §5.3/5.4) — renders active, DB-driven campaigns for
 * a placement. Campaigns are created/scheduled/published in Admin → Marketing
 * & Promotions; the backend /campaigns/active endpoint is the authority for
 * what is visible right now (status + schedule + page + device targeting), so
 * pausing/expiring a campaign stops storefront display without a deploy.
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';

export interface Campaign {
  id: string;
  name: string;
  template: string;
  headline?: string | null;
  subtitle?: string | null;
  ctaText?: string | null;
  ctaUrl?: string | null;
  imageUrl?: string | null;
  mobileImageUrl?: string | null;
  bgColor?: string | null;
  gradient?: string | null;
  textColor?: string | null;
  couponCode?: string | null;
  priority: number;
}

export function useActiveCampaigns(placement: string, page = '') {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch(`/api/v1/campaigns/active?placement=${encodeURIComponent(placement)}&page=${encodeURIComponent(page)}&device=desktop`)
      .then((r) => (r.ok ? r.json() : { campaigns: [] }))
      .then((d) => { if (alive) { setCampaigns(d.campaigns || []); setLoaded(true); } })
      .catch(() => { if (alive) setLoaded(true); });
    return () => { alive = false; };
  }, [placement, page]);
  return { campaigns, loaded };
}

function CampaignInner({ c }: { c: Campaign }) {
  const bg = c.gradient ? undefined : (c.bgColor || '#FAF6EB');
  const style = c.gradient ? { background: c.gradient, color: c.textColor || '#FFFFFF' } : { background: bg, color: c.textColor || '#1E3A2F' };
  return (
    <div className="relative overflow-hidden rounded-card" style={style}>
      {c.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={c.imageUrl}
          alt={c.headline || c.name}
          className="absolute inset-y-0 right-0 hidden h-full w-1/2 object-cover md:block"
          loading="lazy"
        />
      )}
      <div className={`relative z-10 px-6 py-8 sm:px-10 ${c.imageUrl ? 'md:w-1/2 md:pr-16' : ''}`}>
        {c.headline && <h3 className="font-serif text-2xl font-medium leading-snug sm:text-3xl">{c.headline}</h3>}
        {c.subtitle && <p className="mt-2 max-w-md font-sans text-sm opacity-80">{c.subtitle}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {c.ctaText && c.ctaUrl && (
            <Link href={c.ctaUrl} className="btn btn-forest">
              {c.ctaText}
            </Link>
          )}
          {c.couponCode && (
            <span className="rounded-full border border-dashed border-current px-3 py-1 font-sans text-xs font-semibold tracking-wide opacity-90">
              Code: {c.couponCode}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/** Placement slot. Renders nothing (no layout shift) when nothing is active. */
export default function PromotionalSlot({ placement, page = '', className = '' }: { placement: string; page?: string; className?: string }) {
  const { campaigns, loaded } = useActiveCampaigns(placement, page);
  if (!loaded || campaigns.length === 0) return null;
  const campaign = campaigns[0];
  return (
    <section className={`container-page ${className}`} aria-label={campaign.name}>
      <CampaignInner c={campaign} />
    </section>
  );
}
