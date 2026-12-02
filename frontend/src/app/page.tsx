'use client';

import { useEffect, useState } from 'react';
import { productsApi, categoriesApi } from '@/lib/api';
import { adaptProducts, type StoreProduct } from '@/lib/catalog';
import { Hero, TrustStrip, WellnessGoals } from '@/components/home/HeroSections';
import { Bestsellers, FeaturedCampaign, NewArrivals } from '@/components/home/CommerceSections';
import { BrandStory, IngredientIndex, JournalSection, Newsletter, Reviews, SaroniScience, type HomeReview } from '@/components/home/StorySections';
import { CurvedSectionDivider } from '@/components/organic';

type CategoryLite = { id: string; name: string; slug: string; _count?: { products?: number } };

const IV = '#FAF6EB', MINT = '#DCF0E1', FOREST = '#0F3527', LAV = '#DFD8F4';

function HomeSkeleton() {
  return (
    <main>
      <div className="container-page pt-24 pb-16">
        <div className="skeleton h-8 w-48 rounded-full" />
        <div className="skeleton mt-5 h-16 w-full max-w-xl rounded-2xl" />
        <div className="skeleton mt-4 h-16 w-3/4 max-w-xl rounded-2xl" />
        <div className="skeleton mt-8 h-12 w-64 rounded-full" />
      </div>
      <div className="container-page grid grid-cols-2 gap-5 pb-16 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton aspect-[3/4] rounded-[2rem]" />)}
      </div>
    </main>
  );
}

export default function HomePage() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [categories, setCategories] = useState<CategoryLite[]>([]);
  const [reviews, setReviews] = useState<HomeReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [allRes, catRes] = await Promise.all([
          productsApi.getAll({ limit: 60, isActive: true }),
          categoriesApi.getAll(),
        ]);
        if (!alive) return;
        const list = adaptProducts(allRes.data?.products);
        setProducts(list);
        setCategories((catRes.data?.categories ?? []).filter((c: CategoryLite & { isActive?: boolean }) => c.isActive !== false));

        // Reviews: pull a few from the newest product pages if any exist (real data only).
        try {
          const first = list[0];
          if (first) {
            const r = await fetch(`/api/v1/reviews/product/${first.id}`);
            const d = await r.json().catch(() => null);
            const rs = d?.reviews ?? d?.data?.reviews ?? [];
            if (alive && Array.isArray(rs)) setReviews(rs.slice(0, 4));
          }
        } catch { /* reviews optional */ }
      } catch {
        if (alive) setProducts([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  if (loading && products.length === 0 && categories.length === 0) return <HomeSkeleton />;

  const featured = products.filter((p) => p.isFeatured);
  const bestsellers = featured.length >= 3 ? featured : products.slice(0, 10);
  const newest = [...products].sort((a, b) => (a.id < b.id ? 1 : -1)).slice(0, 5);
  const campaignSet = featured.length >= 3 ? featured.slice(0, 3) : bestsellers.slice(0, 3);

  return (
    <main>
      <Hero products={bestsellers} categories={categories} />
      <TrustStrip />
      <WellnessGoals categories={categories} />
      <CurvedSectionDivider from={IV} to={MINT} variant={0} />
      <Bestsellers products={bestsellers.slice(0, 10)} />
      <CurvedSectionDivider from={MINT} to={FOREST} variant={2} />
      <FeaturedCampaign products={campaignSet} />
      <CurvedSectionDivider from={FOREST} to={IV} variant={1} />
      <IngredientIndex />
      <SaroniScience />
      <CurvedSectionDivider from="#DCE9DA" to={IV} variant={3} />
      <NewArrivals products={newest} />
      <CurvedSectionDivider from={IV} to={LAV} variant={2} />
      <JournalSection />
      <CurvedSectionDivider from={LAV} to={FOREST} variant={0} />
      <BrandStory />
      <CurvedSectionDivider from={FOREST} to={IV} variant={1} />
      <Reviews reviews={reviews} products={products.slice(0, 20).map((p) => ({ id: p.id, name: p.name }))} />
      <Newsletter />
    </main>
  );
}
