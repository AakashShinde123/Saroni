'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Leaf, Heart, Zap, Sparkles, Dumbbell, Activity, Bone } from 'lucide-react';
import { categoriesApi } from '@/lib/api';
import { Skeleton } from '@/components/ui/Skeleton';
import { Graphic } from '@/components/Graphic';
import { OrganicBlob, OrganicWave } from '@/components/organic';
import { ENVIRONMENTS } from '@/lib/nature';
import { goalForSlug } from '@/lib/catalog';

// Map category slugs to Lucide botanical icons
const categoryIconMap: Record<string, React.ElementType> = {
  'skin-cure': Sparkles,
  'general-health': Heart,
  'sexual-health': Zap,
  'skin-care': Leaf,
  'muscle-care': Dumbbell,
  'pain-relief': Activity,
  'bone-care': Bone,
};

const defaultCategories = [
  { id: '1', name: 'Skin Cure', slug: 'skin-cure', description: 'Treatments for various skin conditions', _count: { products: 14 } },
  { id: '2', name: 'General Health', slug: 'general-health', description: 'Overall health and immunity boosters', _count: { products: 11 } },
  { id: '3', name: 'Sexual Health', slug: 'sexual-health', description: 'Vitality and performance enhancers', _count: { products: 4 } },
  { id: '4', name: 'Skin Care', slug: 'skin-care', description: 'Daily skincare routine products', _count: { products: 4 } },
  { id: '5', name: 'Muscle Care', slug: 'muscle-care', description: 'Muscle building and recovery', _count: { products: 2 } },
  { id: '6', name: 'Pain Relief', slug: 'pain-relief', description: 'Natural pain relief solutions', _count: { products: 2 } },
  { id: '7', name: 'Bone Care', slug: 'bone-care', description: 'Bone health and strength', _count: { products: 1 } },
];

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const res = await categoriesApi.getAll();
      setCategories(res.data.categories || []);
    } catch (error) {
      console.error('Failed to load categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const data = categories.length > 0 ? categories : defaultCategories;

  return (
    <div className="min-h-screen bg-ivory font-sans">

      {/* Header — Saroni page hero */}
      <section className="relative overflow-hidden bg-forest text-ivory">
        <Graphic id="GLOBAL-SPRIG-A" className="sway pointer-events-none absolute -right-4 top-[-14%] hidden w-[300px] opacity-90 sm:block" sizes="300px" />
        <OrganicBlob shape={4} color="#1D5C42" opacity={0.8} className="-left-24 -top-28 w-[440px]" />
        <OrganicBlob shape={1} color="#E0C37E" opacity={0.14} className="-bottom-36 right-[30%] w-[380px]" delay={2} />
        <div className="container-page relative pb-16 pt-12 text-center md:pb-20 md:pt-14">
          <p className="eyebrow hero-rise text-champagne">Explore</p>
          <h1 className="display h-section hero-rise mt-4 text-ivory" style={{ ["--d" as string]: "120ms" }}>Healing <em className="text-champagne">categories</em></h1>
          <p className="hero-rise mx-auto mt-4 max-w-lg text-sm text-ivory/65" style={{ ["--d" as string]: "240ms" }}>
            Browse our complete range of authentic Ayurvedic formulations — drawn from forest botanicals, earth minerals and modern formulation science, organised by concern.
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-[-1px]"><OrganicWave variant={3} fill="#FAF6EB" height={64} flip /></div>
      </section>

      {/* Grid */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-44 rounded-card" />
              ))}
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {data.map((category, i) => {
                const g = goalForSlug(category.slug, i);
                const count = category._count?.products ?? 0;
                return (
                  <div key={category.id} className="reveal reveal-scale h-[250px] drop-shadow-[0_26px_26px_rgba(15,53,39,0.16)] sm:h-[290px]" style={{ ["--d" as string]: `${i * 80}ms` }}>
                  <Link
                    href={`/categories/${category.slug}`}
                    aria-label={`Shop ${category.name}`}
                    className={`om-tile-${g.shape} group relative block h-full w-full overflow-hidden p-7 lg:p-8`}
                    style={{ background: `linear-gradient(145deg, ${g.bg} 15%, ${g.bg2} 135%)`, color: g.ink }}
                  >
                    <OrganicBlob shape={(i % 6) + 1} color="#fff" opacity={0.28} className="-bottom-[25%] -right-[10%] h-[85%] w-[70%]" delay={i} />
                    <div className="relative z-10 flex h-full max-w-[62%] flex-col">
                      <p className="eyebrow text-[0.66rem] opacity-75">{g.short} · {ENVIRONMENTS[g.environment].label}</p>
                      <h2 className="display mt-3 text-3xl lg:text-4xl">{category.name}</h2>
                      <p className="mt-2 hidden text-sm leading-snug opacity-80 sm:block">{g.blurb}</p>
                      <span className="mt-auto inline-flex items-center gap-3 text-sm font-semibold">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-white/70 transition group-hover:translate-x-1" style={{ color: g.deep }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg></span>
                        {count} {count === 1 ? 'product' : 'products'}
                      </span>
                    </div>
                    <Graphic id={g.assetId} className="absolute -bottom-[4%] -right-[3%] z-10 w-[46%] transition duration-700 ease-out group-hover:-rotate-3 group-hover:scale-[1.07]" sizes="(min-width:1024px) 280px, 50vw" />
                  </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
