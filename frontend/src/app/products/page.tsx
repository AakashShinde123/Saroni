'use client';

import { Suspense } from 'react';
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, useReducedMotion } from 'motion/react';
import { Search, SlidersHorizontal, X, ChevronDown, Package } from 'lucide-react';
import { productsApi, categoriesApi } from '@/lib/api';
import PromotionalSlot from '@/components/promo/PromotionalSlot';
import { Graphic } from '@/components/Graphic';
import { useCart } from '@/context/CartContext';
import { Button, Input, ProductCard, SkeletonProductGrid } from '@/components/ui';
import { ScrollReveal } from '@/components/animations';
import { easeOut } from '@/components/motion/reveal';
import { ENVIRONMENTS } from '@/lib/nature';
import { goalForSlug } from '@/lib/catalog';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  shortDescription?: string;
  hasGold?: boolean;
  isFeatured?: boolean;
  stock?: number;
  averageRating?: number;
  reviewCount?: number;
  category?: { name: string; slug: string };
  images?: { url: string; alt?: string }[];
}

const SORT_OPTIONS = [
  { label: 'Popularity', value: 'salesCount' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Highest Rated', value: 'rating' },
  { label: 'Newest', value: 'createdAt' },
] as const;

const PRICE_RANGES = [
  { label: 'Under ₹500', value: '0-500' },
  { label: '₹500 – ₹1,000', value: '500-1000' },
  { label: '₹1,000 – ₹2,000', value: '1000-2000' },
  { label: 'Above ₹2,000', value: '2000-99999' },
] as const;

const RATING_OPTIONS = [
  { label: '4★ & above', value: '4' },
  { label: '3★ & above', value: '3' },
  { label: '2★ & above', value: '2' },
] as const;

// Map our sort values to API params
function getSortParams(sortBy: string): { sortBy: string; sortOrder?: string } {
  switch (sortBy) {
    case 'price_asc':
      return { sortBy: 'price', sortOrder: 'asc' };
    case 'price_desc':
      return { sortBy: 'price', sortOrder: 'desc' };
    case 'rating':
      return { sortBy: 'averageRating', sortOrder: 'desc' };
    case 'salesCount':
      return { sortBy: 'salesCount', sortOrder: 'desc' };
    default:
      return { sortBy: 'createdAt' };
  }
}

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPriceRange, setSelectedPriceRange] = useState('');
  const [selectedRating, setSelectedRating] = useState('');
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const [sortBy, setSortBy] = useState('salesCount');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const handlePageChange = (nextPage: number) => {
    setCurrentPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // UI state
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);

  const { addItem } = useCart();
  const reduce = useReducedMotion();

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedPriceRange, selectedRating, sortBy]);

  useEffect(() => {
    loadData();
  }, [selectedCategory, selectedPriceRange, selectedRating, sortBy, currentPage]);

  // When the header search sends a ?q= param, run that search once
  useEffect(() => {
    if (!urlQuery.trim()) return;
    (async () => {
      try {
        setLoading(true);
        const res = await productsApi.search(urlQuery.trim());
        setProducts(res.data.products || []);
        setTotalProducts(res.data.products?.length || 0);
        setTotalPages(1);
        setCurrentPage(1);
      } catch (e) {
        console.error('Search failed:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, [urlQuery]);

  const loadData = async () => {
    try {
      setLoading(true);
      const sortParams = getSortParams(sortBy);

      // Build price filter params
      const priceParams: Record<string, any> = {};
      if (selectedPriceRange) {
        const [min, max] = selectedPriceRange.split('-');
        if (min) priceParams.minPrice = Number(min);
        if (max && Number(max) < 99999) priceParams.maxPrice = Number(max);
      }

      const ratingParam: Record<string, any> = {};
      if (selectedRating) {
        ratingParam.minRating = Number(selectedRating);
      }

      const [productsRes, categoriesRes] = await Promise.all([
        productsApi.getAll({
          category: selectedCategory || undefined,
          ...sortParams,
          ...priceParams,
          ...ratingParam,
          page: currentPage,
          limit: 24,
        }),
        categoriesApi.getAll(),
      ]);

      setProducts(productsRes.data.products || []);
      setCategories(categoriesRes.data.categories || []);
      if (productsRes.data.pagination) {
        setTotalPages(productsRes.data.pagination.pages || 1);
        setTotalProducts(productsRes.data.pagination.total || 0);
      }
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return loadData();
    try {
      setLoading(true);
      const res = await productsApi.search(searchQuery);
      setProducts(res.data.products || []);
      setTotalProducts(res.data.products?.length || 0);
      setTotalPages(1);
      setCurrentPage(1);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product: Product) => {
    addItem({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images?.[0]?.url,
      quantity: 1,
    });
  };

  // Map Product to ProductCard shape
  const toCardProduct = (p: Product) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    comparePrice: p.compareAtPrice ?? null,
    rating: p.averageRating,
    reviewCount: p.reviewCount,
    category: p.category?.name,
    images: p.images,
    featured: p.isFeatured,
  });

  // Active filters list for chips
  const activeFilters: { key: string; label: string }[] = [];
  if (selectedCategory) {
    const cat = categories.find((c) => c.slug === selectedCategory);
    activeFilters.push({ key: 'category', label: cat?.name || selectedCategory });
  }
  if (selectedPriceRange) {
    const pr = PRICE_RANGES.find((r) => r.value === selectedPriceRange);
    activeFilters.push({ key: 'price', label: pr?.label || selectedPriceRange });
  }
  if (selectedRating) {
    const rr = RATING_OPTIONS.find((r) => r.value === selectedRating);
    activeFilters.push({ key: 'rating', label: rr?.label || `${selectedRating}★+` });
  }

  const clearFilter = (key: string) => {
    if (key === 'category') setSelectedCategory('');
    if (key === 'price') setSelectedPriceRange('');
    if (key === 'rating') setSelectedRating('');
  };

  const clearAllFilters = () => {
    setSelectedCategory('');
    setSelectedPriceRange('');
    setSelectedRating('');
    setSearchQuery('');
  };

  const currentSortLabel = SORT_OPTIONS.find((o) => o.value === sortBy)?.label || 'Sort';

  // Sidebar filter section
  const FilterSidebar = () => (
    <div className="bg-white border border-forest-pale rounded-2xl p-5 shadow-card space-y-5">
      {/* Category */}
      <div>
        <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-forest mb-3">Category</h3>
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              aria-pressed={selectedCategory === ''}
              onClick={() => setSelectedCategory('')}
              className={`w-full min-h-11 text-left text-sm font-sans px-3 py-2.5 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest ${
                selectedCategory === ''
                  ? 'bg-forest-pale text-forest font-semibold'
                  : 'text-charcoal hover:text-forest hover:bg-ivory'
              }`}
            >
              All Categories
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                type="button"
                aria-pressed={selectedCategory === cat.slug}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`w-full min-h-11 text-left text-sm font-sans px-3 py-2.5 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest ${
                  selectedCategory === cat.slug
                    ? 'bg-forest-pale text-forest font-semibold'
                    : 'text-charcoal hover:text-forest hover:bg-ivory'
                }`}
              >
                {cat.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Divider */}
      <div className="border-t border-border" />

      {/* Price Range */}
      <div>
        <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-forest mb-3">Price range</h3>
        <ul className="space-y-1">
          {PRICE_RANGES.map((range) => (
            <li key={range.value}>
              <button
                type="button"
                aria-pressed={selectedPriceRange === range.value}
                onClick={() =>
                  setSelectedPriceRange(selectedPriceRange === range.value ? '' : range.value)
                }
                className={`w-full min-h-11 text-left text-sm font-sans px-3 py-2.5 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest ${
                  selectedPriceRange === range.value
                    ? 'bg-forest-pale text-forest font-semibold'
                    : 'text-charcoal hover:text-forest hover:bg-ivory'
                }`}
              >
                {range.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Divider */}
      <div className="border-t border-border" />

      {/* Rating */}
      <div>
        <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-forest mb-3">Rating</h3>
        <ul className="space-y-1">
          {RATING_OPTIONS.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                aria-pressed={selectedRating === opt.value}
                onClick={() =>
                  setSelectedRating(selectedRating === opt.value ? '' : opt.value)
                }
                className={`w-full min-h-11 text-left text-sm font-sans px-3 py-2.5 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest ${
                  selectedRating === opt.value
                    ? 'bg-forest-pale text-forest font-semibold'
                    : 'text-charcoal hover:text-forest hover:bg-ivory'
                }`}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {activeFilters.length > 0 && (
        <>
          <div className="border-t border-border" />
          <button
            type="button"
            onClick={clearAllFilters}
            className="w-full min-h-11 text-sm font-sans font-medium text-stone hover:text-destructive transition-colors text-center"
          >
            Clear all filters
          </button>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">

        {/* Page Header — environment-aware Saroni shop hero.
            With a category filter active, the hero adopts that category's
            natural environment (forest / ocean / earth / science). */}
        {(() => {
          const goal = selectedCategory ? goalForSlug(selectedCategory, 0) : null;
          const env = goal ? ENVIRONMENTS[goal.environment] : null;
          const heroBg = env
            ? `linear-gradient(115deg, ${env.tint} 0%, #F1F2DE 55%, #FAF6EB 100%)`
            : 'linear-gradient(115deg,#DFEDD9 0%,#F1F2DE 55%,#FAF6EB 100%)';
          const bgId = env ? env.heroAssetId : 'SHOP-HERO-FOREST-01';
          const accent = env ? env.accent : '#1D5C42';
          const eyebrow = env ? `The Saroni collection · ${env.label}` : 'The Saroni collection';
          return (
        <section className="relative -mx-4 mb-8 overflow-hidden px-4 pb-10 pt-2 md:-mx-6 md:mb-10 md:px-6 lg:-mx-8 lg:px-8" style={{ background: heroBg }}>
          <Graphic id={bgId} ratio={false} className="pointer-events-none absolute inset-0 h-full w-full opacity-70" sizes="100vw" />
          <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(100deg, rgba(250,246,235,0.85) 30%, rgba(250,246,235,0.25) 100%)' }} />
          <Graphic id="GLOBAL-SPRIG-A" className="sway pointer-events-none absolute -right-6 top-[-16%] hidden w-[280px] opacity-80 sm:block" sizes="280px" />
          <Graphic id="GLOBAL-SPRIG-B" className="float pointer-events-none absolute bottom-[-40%] right-[30%] hidden w-[200px] opacity-50 lg:block" sizes="200px" />
          <ScrollReveal>
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow hero-rise mb-3 inline-flex items-center gap-3" style={{ color: accent }}><span className="h-px w-10" style={{ background: accent }} />{eyebrow}</p>
                <h1 className="display h-section hero-rise mt-2 text-forest" style={{ ["--d" as string]: "120ms" }}>
                  Wellness, <em style={{ color: accent }}>thoughtfully made.</em>
                </h1>
                <p className="hero-rise mt-3 max-w-2xl leading-relaxed text-charcoal/75" style={{ ["--d" as string]: "240ms" }}>
                  Explore Ayurvedic essentials, crafted to support your everyday rituals.
                </p>
              </div>
              {!loading && (
                <div className="inline-flex items-center gap-2 self-start rounded-full bg-white px-4 py-2 font-sans text-sm text-stone shadow-md sm:self-auto">
                  <Package size={16} style={{ color: accent }} />
                  <span><strong className="text-forest">{totalProducts}</strong> products</span>
                </div>
              )}
            </div>
          </ScrollReveal>
        </section>
          );
        })()}

        {/* Search Bar */}
        <ScrollReveal delay={0.05}>
          <div className="flex gap-2 mb-8 max-w-2xl">
            <div className="relative flex-1">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-stone pointer-events-none"
                size={18}
              />
              <input
                type="text"
                id="products-search"
                aria-label="Search products"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full min-h-12 border border-border rounded-xl pl-11 pr-4 py-3 font-sans text-sm text-charcoal placeholder:text-muted bg-white focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent transition-shadow"
              />
            </div>
            <Button variant="primary" size="md" className="min-h-12 px-6" onClick={handleSearch}>
              Search
            </Button>
          </div>
        </ScrollReveal>

        {/* Mobile: filter chips row + filter drawer button */}
        <div className="flex md:hidden items-center gap-2 mb-4 flex-wrap">
          <button
            type="button"
            aria-expanded={filterDrawerOpen}
            aria-controls="products-filter-drawer"
            onClick={() => setFilterDrawerOpen(true)}
            className="flex min-h-11 items-center gap-2 px-4 border border-border rounded-full text-sm font-sans font-medium text-charcoal bg-white hover:border-forest transition-colors"
          >
            <SlidersHorizontal size={14} />
            Filters
            {activeFilters.length > 0 && (
              <span className="ml-0.5 bg-gold text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-medium">
                {activeFilters.length}
              </span>
            )}
          </button>

          {/* Mobile active filter chips */}
          {activeFilters.map((f) => (
            <span
              key={f.key}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-sans font-medium bg-gold/15 text-gold-dark"
            >
              {f.label}
              <button
                onClick={() => clearFilter(f.key)}
                aria-label={`Remove ${f.label} filter`}
                className="hover:opacity-70 transition-opacity"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>

        {/* Main layout: sidebar + grid */}
        <div className="flex gap-6 lg:gap-8">
          {/* Desktop Sidebar */}
          <aside aria-label="Product filters" className="hidden md:block w-[248px] flex-shrink-0">
            <ScrollReveal direction="left">
              <FilterSidebar />
            </ScrollReveal>
          </aside>

          {/* Product area */}
          <div className="flex-1 min-w-0">
            {/* Sort + results bar */}
            <div className="flex items-center justify-between mb-5 gap-3 flex-wrap rounded-2xl border border-border bg-white px-4 py-3 shadow-card">
              {/* Desktop active filter chips */}
              <div className="hidden md:flex items-center gap-2 flex-wrap">
                {activeFilters.length > 0 ? (
                  <>
                    {activeFilters.map((f) => (
                      <span
                        key={f.key}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-sans font-medium bg-forest-pale text-forest"
                      >
                        {f.label}
                        <button
                          onClick={() => clearFilter(f.key)}
                          aria-label={`Remove ${f.label} filter`}
                          className="hover:opacity-70 transition-opacity"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="min-h-10 text-xs font-sans text-stone hover:text-destructive transition-colors ml-1"
                    >
                      Clear all
                    </button>
                  </>
                ) : (
                  <p className="text-sm font-sans text-stone">
                    {!loading && `Showing ${products.length} of ${totalProducts} products`}
                  </p>
                )}
              </div>

              {/* Sort dropdown */}
              <div className="relative ml-auto">
                <button
                  type="button"
                  aria-expanded={sortDropdownOpen}
                  onClick={() => setSortDropdownOpen((v) => !v)}
                  className="flex min-h-11 items-center gap-2 px-4 border border-border rounded-xl bg-white text-sm font-sans text-charcoal hover:border-forest transition-colors"
                >
                  <span className="text-stone">Sort by</span>
                  <span className="text-forest font-medium">{currentSortLabel}</span>
                  <ChevronDown
                    size={14}
                    className={`text-stone transition-transform duration-200 ${sortDropdownOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {sortDropdownOpen && (
                  <div role="group" aria-label="Sort products" className="absolute right-0 top-full mt-2 z-30 bg-white border border-border rounded-xl shadow-card py-1 min-w-[220px] overflow-hidden">
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setSortBy(opt.value);
                          setSortDropdownOpen(false);
                        }}
                        className={`w-full min-h-11 text-left px-4 py-2.5 text-sm font-sans transition-colors ${
                          sortBy === opt.value
                            ? 'text-forest font-semibold bg-forest-pale'
                            : 'text-charcoal hover:bg-ivory hover:text-forest'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Content */}
            {loading ? (
              <SkeletonProductGrid count={12} />
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <Package className="w-16 h-16 text-stone/40 mx-auto mb-5" />
                <h2 className="font-serif text-2xl text-forest mb-2">No products found</h2>
                <p className="font-sans text-stone mb-6">
                  {activeFilters.length > 0 || searchQuery
                    ? 'Try adjusting your search or filters'
                    : 'Our catalogue is being updated. Check back soon.'}
                </p>
                {(activeFilters.length > 0 || searchQuery) && (
                  <Button variant="secondary" size="md" onClick={clearAllFilters}>
                    Browse all products
                  </Button>
                )}
              </div>
            ) : (
              <>
                <PromotionalSlot placement="SHOP_TOP" page="/products" className="mt-10" />
                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 overflow-x-clip">
                  {products.map((product, index) => (
                    <motion.div
                      key={product.id}
                      data-reveal
                      className={`h-full w-full ${index % 2 === 1 ? 'lg:translate-y-6 xl:translate-y-8' : ''}`}
                      initial={reduce ? false : { opacity: 0, x: index % 2 === 0 ? -28 : 28, y: 12 }}
                      whileInView={{ opacity: 1, x: 0, y: 0 }}
                      viewport={{ once: false, amount: 0.35 }}
                      transition={{
                        duration: 0.42,
                        delay: reduce ? 0 : (index % 3) * 0.05,
                        ease: easeOut,
                      }}
                    >
                      <ProductCard
                        product={toCardProduct(product)}
                        onAddToCart={() => handleAddToCart(product)}
                      />
                    </motion.div>
                  ))}
                </div>

                {/* Load More / Pagination */}
                {totalPages > 1 && (
                  <div className="mt-10 flex flex-col items-center gap-4">
                    {/* Page info */}
                    <p className="text-sm font-sans text-stone">
                      Page {currentPage} of {totalPages} &mdash; {totalProducts} products total
                    </p>

                    {/* Pagination controls */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="px-4 py-2 rounded-lg border border-border bg-white text-sm font-sans text-charcoal hover:border-gold hover:text-gold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>

                      <div className="flex gap-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          let pageNum: number;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (currentPage <= 3) {
                            pageNum = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = currentPage - 2 + i;
                          }
                          return (
                            <button
                              key={pageNum}
                              onClick={() => handlePageChange(pageNum)}
                              className={`w-10 h-10 rounded-lg text-sm font-sans font-medium transition-colors ${
                                currentPage === pageNum
                                  ? 'bg-gold text-white shadow-sm'
                                  : 'bg-white border border-border text-charcoal hover:border-gold hover:text-gold'
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 rounded-lg border border-border bg-white text-sm font-sans text-charcoal hover:border-gold hover:text-gold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </div>

                    {/* Load More alternative for mobile */}
                    {currentPage < totalPages && (
                      <Button
                        variant="secondary"
                        size="md"
                        className="md:hidden"
                        onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                      >
                        Load More
                      </Button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {filterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setFilterDrawerOpen(false)}
          />
          {/* Drawer */}
          <div id="products-filter-drawer" className="relative ml-auto w-[min(88vw,360px)] h-full bg-ivory overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-white">
              <h2 className="font-serif text-lg text-forest">Filters</h2>
              <button
                onClick={() => setFilterDrawerOpen(false)}
                aria-label="Close filters"
                className="text-stone hover:text-charcoal transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-5">
              <FilterSidebar />
            </div>
            <div className="px-5 py-4 border-t border-border bg-white">
              <Button
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => setFilterDrawerOpen(false)}
              >
                View {totalProducts} Results
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Backdrop click to close sort dropdown */}
      {sortDropdownOpen && (
        <div
          className="fixed inset-0 z-20"
          onClick={() => setSortDropdownOpen(false)}
        />
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-ivory" />}>
      <ProductsPageContent />
    </Suspense>
  );
}
