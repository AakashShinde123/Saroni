'use client';

/**
 * PDP enhancements (spec V2 §3.2): active-offer strip + recently-viewed rail.
 * Offers come from the backend's public /campaigns/offers/active feed — display
 * only; the order engine remains the sole discount authority (pricing integrity).
 * Recently viewed is localStorage-based and excludes the current product.
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Tag, ChevronRight } from 'lucide-react';

interface Offer {
  code: string;
  description?: string | null;
  type: string;
  value: string | number;
  minOrderAmount?: string | number | null;
}

function offerLabel(o: Offer): string {
  const v = Number(o.value);
  if (o.type === 'PERCENTAGE') return `${Math.round(v)}% off`;
  if (o.type === 'FREE_SHIPPING') return 'Free shipping';
  return `₹${Math.round(v)} off`;
}

export function OffersStrip({ className = '' }: { className?: string }) {
  const [offers, setOffers] = useState<Offer[]>([]);
  useEffect(() => {
    fetch('/api/v1/campaigns/offers/active')
      .then((r) => (r.ok ? r.json() : { offers: [] }))
      .then((d) => setOffers((d.offers || []).slice(0, 3)))
      .catch(() => {});
  }, []);
  if (offers.length === 0) return null;
  return (
    <div className={`rounded-xl border border-champagne/50 bg-champagne/10 px-4 py-3 ${className}`} data-testid="pdp-offers">
      <p className="flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-wide text-forest">
        <Tag className="h-3.5 w-3.5" /> Available offers
      </p>
      <ul className="mt-2 space-y-1.5">
        {offers.map((o) => (
          <li key={o.code} className="flex items-baseline gap-2 font-sans text-sm text-charcoal/80">
            <span className="font-semibold text-forest">{offerLabel(o)}</span>
            <span className="text-charcoal/60">
              with code <span className="font-mono font-semibold text-charcoal">{o.code}</span>
              {o.minOrderAmount && Number(o.minOrderAmount) > 0 ? ` on orders ≥ ₹${Number(o.minOrderAmount)}` : ''}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface RecentlyViewedItem {
  slug: string;
  name: string;
  price: number;
  imageUrl?: string;
}

const RV_KEY = 'saroni-recently-viewed';

export function recordRecentlyViewed(item: RecentlyViewedItem) {
  try {
    const raw = JSON.parse(localStorage.getItem(RV_KEY) || '[]');
    const next = [item, ...raw.filter((x: RecentlyViewedItem) => x.slug !== item.slug)].slice(0, 8);
    localStorage.setItem(RV_KEY, JSON.stringify(next));
  } catch {
    // private mode / storage disabled — feature is optional
  }
}

export function RecentlyViewed({ excludeSlug, className = '' }: { excludeSlug?: string; className?: string }) {
  const [items, setItems] = useState<RecentlyViewedItem[]>([]);
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(RV_KEY) || '[]') as RecentlyViewedItem[];
      setItems(raw.filter((x) => x.slug !== excludeSlug).slice(0, 4));
    } catch {
      setItems([]);
    }
  }, [excludeSlug]);
  if (items.length === 0) return null;
  return (
    <section className={`space-y-4 ${className}`} aria-label="Recently viewed products">
      <h2 className="font-serif text-xl font-semibold text-charcoal">Recently Viewed</h2>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {items.map((p) => (
          <Link key={p.slug} href={`/products/${p.slug}`} className="group w-36 shrink-0 rounded-card bg-white/70 p-3 ring-1 ring-forest/5 transition hover:shadow-lg">
            <div className="relative aspect-square overflow-hidden rounded-xl bg-ivory">
              {p.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.imageUrl} alt={p.name} className="h-full w-full object-contain p-2" loading="lazy" />
              ) : (
                <div className="grid h-full w-full place-items-center font-serif text-3xl text-forest/30">✻</div>
              )}
            </div>
            <p className="mt-2 line-clamp-2 font-sans text-xs font-medium text-charcoal group-hover:underline">{p.name}</p>
            <p className="mt-0.5 font-sans text-xs text-stone">₹{Number(p.price).toLocaleString('en-IN')}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
