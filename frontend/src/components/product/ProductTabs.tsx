'use client';

import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Check } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { StarRating } from '@/components/ui/StarRating';
import { Graphic } from '@/components/Graphic';
import { ENVIRONMENTS, originForIngredientText } from '@/lib/nature';
import { normalizeIngredients } from './normalizeIngredients';

interface Review {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt?: string;
  verified?: boolean;
}

interface ProductTabsProps {
  product: {
    description?: string;
    ingredients?: (string | { name: string; benefits?: string })[] | Record<string, unknown> | string | null;
    dosage?: string;
    howToUse?: string;
    averageRating?: number;
    reviewCount?: number;
  };
  reviews?: Review[];
}

const TABS = [
  { key: 'description', label: 'Description' },
  { key: 'ingredients', label: 'Ingredients' },
  { key: 'how-to-use', label: 'How to Use' },
  { key: 'reviews', label: 'Reviews' },
] as const;

type TabKey = typeof TABS[number]['key'];

// Rating breakdown mock — replace with real data as needed
function getRatingBreakdown(reviews: Review[]) {
  const counts = [0, 0, 0, 0, 0]; // index 0 = 1-star, index 4 = 5-star
  reviews.forEach((r) => {
    const idx = Math.min(4, Math.max(0, Math.round(r.rating) - 1));
    counts[idx]++;
  });
  return counts;
}

export function ProductTabs({ product, reviews = [] }: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('description');
  const reduce = useReducedMotion();

  const {
    description,
    ingredients = [],
    dosage,
    howToUse,
    averageRating = 0,
    reviewCount = 0,
  } = product;

  const breakdown = getRatingBreakdown(reviews);
  const maxCount = Math.max(...breakdown, 1);

  const normalizedIngredients = normalizeIngredients(ingredients);

  return (
    <div className="bg-white rounded-2xl border border-border overflow-hidden">
      {/* Tab bar */}
      <div role="tablist" aria-label="Product information" className="flex border-b border-border overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            id={`product-tab-${tab.key}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            aria-controls="product-tabpanel"
            tabIndex={activeTab === tab.key ? 0 : -1}
            onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
              const currentIndex = TABS.findIndex(({ key }) => key === tab.key);
              let nextIndex = currentIndex;

              if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % TABS.length;
              if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + TABS.length) % TABS.length;
              if (event.key === 'Home') nextIndex = 0;
              if (event.key === 'End') nextIndex = TABS.length - 1;
              if (nextIndex === currentIndex) return;

              event.preventDefault();
              const nextTab = TABS[nextIndex];
              setActiveTab(nextTab.key);
              event.currentTarget.parentElement
                ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]
                ?.focus();
            }}
            className={`relative px-5 sm:px-6 py-4 font-sans text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest ${
              activeTab === tab.key
                ? 'text-forest'
                : 'text-stone hover:text-charcoal'
            }`}
          >
            {tab.label}
            {tab.key === 'reviews' && reviewCount > 0 && (
              <span className="ml-1.5 text-xs text-muted">({reviewCount})</span>
            )}
            {activeTab === tab.key && (
              <motion.span
                layoutId="product-tab-underline"
                aria-hidden="true"
                transition={{ duration: reduce ? 0 : 0.2, ease: 'easeOut' }}
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold rounded-t"
              />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="p-5 sm:p-6 lg:p-8">
          <motion.div
            key={activeTab}
            id="product-tabpanel"
            role="tabpanel"
            aria-labelledby={`product-tab-${activeTab}`}
            tabIndex={0}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: 'easeOut' }}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 rounded-sm"
          >
        {/* Description */}
        {activeTab === 'description' && (
          <div className="prose prose-sm max-w-none font-sans text-stone leading-relaxed">
            {description ? (
              <p className="whitespace-pre-line">{description}</p>
            ) : (
              <p className="text-muted italic">No description available.</p>
            )}
          </div>
        )}

        {/* Ingredients — with nature-origin badges derived from the label text */}
        {activeTab === 'ingredients' && (
          <div>
            {normalizedIngredients.length > 0 ? (
              <>
                <ul className="space-y-3">
                  {normalizedIngredients.map((ing, i) => {
                    const text = `${ing.name} ${'benefits' in ing && ing.benefits ? ing.benefits : ''}`;
                    const { origin, label } = originForIngredientText(text);
                    const env = ENVIRONMENTS[origin];
                    return (
                      <li key={i} className="flex items-start gap-3">
                        <div className="mt-0.5 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: `${env.accent}1f` }}>
                          <Check size={12} style={{ color: env.deep }} />
                        </div>
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-sans font-medium text-charcoal text-sm">{ing.name}</span>
                            <span
                              className="rounded-full px-2 py-0.5 font-sans text-[0.62rem] font-semibold uppercase tracking-[0.12em]"
                              style={{ background: `${env.accent}22`, color: env.deep }}
                            >
                              {env.label} origin
                            </span>
                          </div>
                          {'benefits' in ing && ing.benefits && (
                            <p className="font-sans text-xs text-stone mt-0.5">{ing.benefits}</p>
                          )}
                          <p className="font-sans text-[0.68rem] text-stone/70 mt-0.5">{label}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {/* the four natural worlds — visual footer strip */}
                <div className="mt-7 rounded-2xl bg-ivory p-4 sm:p-5 ring-1 ring-forest/10">
                  <p className="font-sans text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-stone">
                    Where Saroni ingredients come from
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {(Object.keys(ENVIRONMENTS) as (keyof typeof ENVIRONMENTS)[]).map((key) => {
                      const env = ENVIRONMENTS[key];
                      return (
                        <div key={key} className="flex items-center gap-3">
                          <Graphic id={env.assetId} ratio={false} className="h-12 w-12 shrink-0 overflow-hidden rounded-full ring-1 ring-forest/10" sizes="48px" imgClassName="object-cover" />
                          <div>
                            <p className="font-sans text-xs font-semibold text-forest">{env.label}</p>
                            <p className="font-sans text-[0.62rem] leading-tight text-stone/75">{env.tagline}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-3 font-sans text-[0.66rem] leading-snug text-stone/70">
                    Origin badges reflect the ingredient names printed on the label. Always follow the usage directions on the product pack.
                  </p>
                </div>
              </>
            ) : (
              <p className="font-sans text-muted italic text-sm">
                Ingredients information not available.
              </p>
            )}
          </div>
        )}

        {/* How to Use */}
        {activeTab === 'how-to-use' && (
          <div className="font-sans text-stone text-sm leading-relaxed">
            {howToUse || dosage ? (
              <p className="whitespace-pre-line">{howToUse || dosage}</p>
            ) : (
              <p className="text-muted italic">
                Please consult a healthcare professional for dosage and usage information.
              </p>
            )}
          </div>
        )}

        {/* Reviews */}
        {activeTab === 'reviews' && (
          <div className="space-y-8">
            {/* Rating summary */}
            {reviews.length > 0 ? (
              <>
                <div className="flex flex-col sm:flex-row gap-8">
                  {/* Overall score */}
                  <div className="flex flex-col items-center justify-center text-center min-w-[120px]">
                    <span className="font-serif font-semibold text-5xl text-charcoal leading-none">
                      {averageRating.toFixed(1)}
                    </span>
                    <StarRating rating={averageRating} size={20} className="mt-2" />
                    <p className="font-sans text-xs text-stone mt-1">{reviewCount} reviews</p>
                  </div>

                  {/* Breakdown bars */}
                  <div className="flex-1 space-y-2">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = breakdown[star - 1];
                      const pct = Math.round((count / maxCount) * 100);
                      return (
                        <div key={star} className="flex items-center gap-3">
                          <span className="font-sans text-xs text-stone w-4 text-right flex-shrink-0">
                            {star}
                          </span>
                          <div className="flex-1 h-2 bg-border rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gold rounded-full transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="font-sans text-xs text-muted w-6 flex-shrink-0">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Review cards */}
                <div className="space-y-6 divide-y divide-border">
                  {reviews.map((review) => (
                    <div key={review.id} className="pt-6 first:pt-0">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <p className="font-sans font-medium text-charcoal text-sm">{review.authorName}</p>
                          {review.verified && (
                            <p className="font-sans text-xs text-success mt-0.5 flex items-center gap-1">
                              <Check size={10} /> Verified Purchase
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <StarRating rating={review.rating} size={14} />
                          {review.createdAt && (
                            <p className="font-sans text-xs text-muted">
                              {new Date(review.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </p>
                          )}
                        </div>
                      </div>
                      <blockquote className="font-serif italic text-stone text-base leading-relaxed">
                        &ldquo;{review.comment}&rdquo;
                      </blockquote>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-4">
                  <StarRating rating={0} size={24} />
                </div>
                <p className="font-serif text-lg text-charcoal font-medium">No reviews yet</p>
                <p className="font-sans text-sm text-stone mt-1">Be the first to share your experience!</p>
              </div>
            )}
          </div>
        )}
          </motion.div>
      </div>
    </div>
  );
}
