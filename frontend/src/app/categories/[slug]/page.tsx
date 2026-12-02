'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Leaf, Heart, Zap, Sparkles, Dumbbell, Activity, Bone } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { categoriesApi } from '@/lib/api';
import { ProductCard } from '@/components/ui/ProductCard';
import { SkeletonProductGrid } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { Graphic } from '@/components/Graphic';
import PromotionalSlot from '@/components/promo/PromotionalSlot';
import { OrganicBlob, OrganicWave } from '@/components/organic';
import { goalForSlug } from '@/lib/catalog';

const categoryIconMap: Record<string, React.ElementType> = {
  'skin-cure': Sparkles,
  'general-health': Heart,
  'sexual-health': Zap,
  'skin-care': Leaf,
  'muscle-care': Dumbbell,
  'pain-relief': Activity,
  'bone-care': Bone,
};

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [category, setCategory] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    if (slug) loadCategory();
  }, [slug]);

  const loadCategory = async () => {
    try {
      const res = await categoriesApi.getBySlug(slug);
      setCategory(res.data.category);
    } catch (error) {
      console.error('Failed to load category:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory font-sans">
        <section className="bg-forest py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-6 w-32 mb-6 rounded bg-white/10 animate-pulse" />
            <div className="h-12 w-64 rounded bg-white/10 animate-pulse" />
          </div>
        </section>
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SkeletonProductGrid count={8} />
          </div>
        </section>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen bg-ivory font-sans flex flex-col items-center justify-center gap-5">
        <p className="font-serif text-2xl text-charcoal">Category not found</p>
        <Link href="/categories">
          <Button variant="secondary">Browse All Categories</Button>
        </Link>
      </div>
    );
  }

  const Icon = categoryIconMap[slug] ?? Leaf;
  const g = goalForSlug(slug, 0);

  return (
    <div className="min-h-screen bg-ivory font-sans">

      {/* Header — Saroni page hero */}
      <section className="relative overflow-hidden bg-forest text-ivory">
        <Graphic id="GLOBAL-SPRIG-A" className="sway pointer-events-none absolute -right-4 top-[-14%] hidden w-[300px] opacity-90 sm:block" sizes="300px" />
        <Graphic id="GLOBAL-SPRIG-B" className="float pointer-events-none absolute bottom-[-30%] right-[24%] hidden w-[220px] opacity-70 lg:block" sizes="220px" />
        <OrganicBlob shape={4} color="#1D5C42" opacity={0.8} className="-left-24 -top-28 w-[440px]" />
        <OrganicBlob shape={1} color="#E0C37E" opacity={0.14} className="-bottom-36 right-[40%] w-[380px]" delay={2} />
        <div className="container-page relative pb-16 pt-12 md:pb-20 md:pt-14">
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 text-ivory/60 hover:text-champagne font-sans text-sm mb-6 transition-colors"
          >
            <ArrowLeft size={16} /> All Categories
          </Link>
          <p className="eyebrow hero-rise text-champagne">{g.short}</p>
          <h1 className="display h-section hero-rise mt-4 text-ivory" style={{ ["--d" as string]: "120ms" }}>{category.name}</h1>
          {(category.description || g.blurb) && (
            <p className="hero-rise mt-4 max-w-xl text-ivory/70" style={{ ["--d" as string]: "240ms" }}>{category.description || g.blurb}</p>
          )}
        </div>
        <div className="absolute inset-x-0 bottom-[-1px]"><OrganicWave variant={3} fill="#FAF6EB" height={64} flip /></div>
      </section>

      {/* Category promotional campaign (DB-driven, spec V2 §5.4) */}
      <PromotionalSlot placement="CATEGORY_TOP" page={`/categories/${category.slug}`} className="pt-10" />

      {/* Products */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {!category.products || category.products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-stone font-sans mb-6">No products in this category yet.</p>
              <Link href="/products">
                <Button variant="secondary">Browse All Products</Button>
              </Link>
            </div>
          ) : (
            <>
              <p className="text-stone font-sans text-sm mb-8">
                {category.products.length} product{category.products.length !== 1 ? 's' : ''}
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {category.products.map((product: any, index: number) => (
                  <div key={product.id} className={`h-full ${index % 2 === 1 ? 'lg:translate-y-6 xl:translate-y-8' : ''}`}>
                  <ProductCard
                    product={{
                      id: product.id,
                      name: product.name,
                      slug: product.slug,
                      price: product.price,
                      comparePrice: product.mrp ?? product.comparePrice,
                      rating: product.rating,
                      reviewCount: product.reviewCount,
                      category: category.name,
                      images: product.images,
                      featured: product.hasGold || product.featured,
                    }}
                    onAddToCart={(p) => addItem(p)}
                  />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
