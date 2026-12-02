'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Droplets, Scissors, Apple, Shield, Bone, Brain, Zap, LayoutGrid } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { productsApi } from '@/lib/api';
import { ProductCard, SkeletonProductGrid } from '@/components/ui';
import { useCart } from '@/context/CartContext';
import { Reveal, revealMotion } from '@/components/motion/reveal';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number | null;
  rating?: number;
  reviewCount?: number;
  category?: string;
  shortDescription?: string | null;
  tags?: string[];
  images?: { url: string }[];
  featured?: boolean;
}

const concerns = [
  { label: 'All', value: 'all', icon: LayoutGrid, keywords: [] },
  { label: 'Skin', value: 'skin', icon: Droplets, keywords: ['skin', 'beauty', 'acne', 'rash'] },
  { label: 'Hair', value: 'hair', icon: Scissors, keywords: ['hair', 'scalp', 'dandruff'] },
  { label: 'Digestion', value: 'digestion', icon: Apple, keywords: ['digestion', 'digestive', 'constipation', 'acidity', 'bloating', 'stomach', 'gut'] },
  { label: 'Immunity', value: 'immunity', icon: Shield, keywords: ['immunity', 'immune', 'cough', 'cold'] },
  { label: 'Joint Care', value: 'joints', icon: Bone, keywords: ['joint', 'bone', 'arthritis', 'muscle', 'backache', 'cartilage', 'stiffness'] },
  { label: 'Stress', value: 'stress', icon: Brain, keywords: ['stress', 'anxiety', 'sleep', 'relaxation', 'nervous'] },
  { label: 'Energy', value: 'energy', icon: Zap, keywords: ['energy', 'fatigue', 'vitality', 'rejuvenator', 'low motivation'] },
];

function normalizeProduct(raw: any): Product {
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    price: raw.price,
    comparePrice: raw.comparePrice ?? raw.compareAtPrice ?? null,
    rating: raw.averageRating ?? raw.rating ?? undefined,
    reviewCount: raw.reviewCount ?? undefined,
    category: raw.category?.name ?? raw.category ?? undefined,
    shortDescription: raw.shortDescription?.split('. ')[0] ?? '',
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    images: raw.images ?? [],
    featured: raw.featured ?? raw.hasGold ?? false,
  };
}

export function ShopByConcern() {
  const { addItem } = useCart();
  const reduce = useReducedMotion();
  const [activeConcern, setActiveConcern] = useState('all');
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const activeConcernLabel = concerns.find(({ value }) => value === activeConcern)?.label ?? 'this concern';

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await productsApi.getAll({ limit: 100 });
        const raw: any[] = res.data.products || res.data.data || [];
        setAllProducts(raw.map(normalizeProduct));
      } catch (err) {
        console.error('ShopByConcern: failed to load products', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    if (activeConcern === 'all') {
      setFiltered(allProducts.slice(0, 8));
    } else {
      const selectedConcern = concerns.find(({ value }) => value === activeConcern);
      const keywords = selectedConcern?.keywords ?? [];
      const matches = allProducts.filter((product) => {
        const searchableText = [
          product.name,
          product.category,
          product.shortDescription,
          ...(product.tags ?? []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return keywords.some((keyword) => searchableText.includes(keyword));
      });
      setFiltered(matches.slice(0, 8));
    }
  }, [activeConcern, allProducts]);

  return (
    <section className="py-16 md:py-20 bg-ivory">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-10">
          <Reveal delay={0.08}>
            <h2 className="font-serif font-bold text-3xl md:text-4xl text-charcoal mb-3">
              What Does Your Body Need?
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="font-sans text-stone text-base max-w-xl mx-auto">
              Discover Ayurvedic formulations tailored to your specific wellness needs.
            </p>
          </Reveal>
        </div>

        {/* Concern chips */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {concerns.map(({ label, value, icon: Icon }, index) => {
            const isActive = activeConcern === value;
            return (
              <motion.div
                key={value}
                className="inline-flex"
                {...revealMotion(reduce, { y: 20, delay: index * 0.06, duration: 0.65 })}
              >
                <button
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveConcern(value)}
                  className={[
                    'inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-sans font-medium',
                    'transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest',
                    isActive
                      ? 'bg-gold text-white shadow-sm hover:bg-gold-dark'
                      : 'border border-forest/40 text-forest bg-transparent hover:border-forest hover:bg-forest/5',
                  ].join(' ')}
                >
                  <Icon size={15} />
                  {label}
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Product grid */}
        {loading ? (
          <SkeletonProductGrid count={8} />
        ) : allProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="font-serif text-xl text-charcoal mb-2">Products coming soon</p>
            <p className="font-sans text-stone text-sm">Our Ayurvedic collection is being curated for you.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div role="status" className="text-center py-12">
            <p className="font-serif text-xl text-charcoal mb-2">
              No products match {activeConcernLabel.toLowerCase()} right now.
            </p>
            <p className="font-sans text-stone text-sm">
              Try another concern or browse the full collection below.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {filtered.map((product, index) => (
              <motion.div
                key={product.id}
                {...revealMotion(reduce, { y: 28, delay: (index % 3) * 0.1, duration: 0.7 })}
              >
                <ProductCard
                  product={product}
                  onAddToCart={(p) => addItem(p)}
                  revealImage
                  revealDelay={(index % 3) * 0.1}
                />
              </motion.div>
            ))}
          </div>
        )}

        {/* View all link */}
        <div className="text-center mt-10">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 font-sans font-medium text-forest hover:text-forest-dark underline underline-offset-4 transition-colors"
          >
            View All Products
          </Link>
        </div>
      </div>
    </section>
  );
}
