'use client';

import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion, useReducedMotion } from 'motion/react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { productsApi, wishlistApi } from '@/lib/api';
import { getProductImageFallback } from '@/lib/product-images';
import { ImageGallery, ProductInfo, ProductTabs, StickyAddToBar, FrequentlyBought } from '@/components/product';
import { OffersStrip, RecentlyViewed, recordRecentlyViewed } from '@/components/product/PdpEnhancements';
import PromotionalSlot from '@/components/promo/PromotionalSlot';
import { PincodeCheck } from '@/components/product/PincodeCheck';
import { ProductCard } from '@/components/ui/ProductCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { easeOut } from '@/components/motion/reveal';

const revealViewport = { once: true, amount: 0.2 };

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addingToWishlist, setAddingToWishlist] = useState(false);

  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const reduce = useReducedMotion();

  // Ref forwarded to ProductInfo's "Add to Bag" button so StickyAddToBar can observe it
  const addToCartRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (slug) loadProduct();
  }, [slug]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const res = await productsApi.getBySlug(slug);
      setProduct(res.data.product);
      setRelatedProducts(res.data.relatedProducts || []);
      const firstImage = res.data.product?.images?.[0]?.url || res.data.product?.imageUrl;
      if (res.data.product?.slug) {
        recordRecentlyViewed({ slug: res.data.product.slug, name: res.data.product.name, price: res.data.product.price, imageUrl: firstImage });
      }
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (quantity: number = 1) => {
    if (!product) return;
    addItem({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images?.[0]?.url,
      quantity,
    });
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      // Don't redirect while auth is still being checked on page load
      if ((window as any).__authLoading) return;
      window.location.href = '/auth/login?redirect=' + encodeURIComponent(window.location.pathname);
      return;
    }
    setAddingToWishlist(true);
    try {
      if (isWishlisted) {
        await wishlistApi.remove(product.id);
        setIsWishlisted(false);
      } else {
        await wishlistApi.add(product.id);
        setIsWishlisted(true);
      }
    } catch (err) {
      console.error('Wishlist error:', err);
    } finally {
      setAddingToWishlist(false);
    }
  };

  const handleAddAllToCart = (productIds: string[]) => {
    const allProducts = [product, ...relatedProducts].filter((p) =>
      productIds.includes(p?.id)
    );
    allProducts.forEach((p) => {
      if (p) {
        addItem({
          id: p.id,
          slug: p.slug,
          name: p.name,
          price: p.price,
          image: p.images?.[0]?.url,
          quantity: 1,
        });
      }
    });
  };

  // ---- Loading skeleton ----
  if (loading) {
    return (
      <div className="min-h-screen bg-ivory">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] gap-8">
            {/* Image skeleton */}
            <div className="space-y-3">
              <Skeleton className="aspect-square rounded-2xl w-full" />
              <div className="flex gap-2.5">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="w-[72px] h-[72px] rounded-xl flex-shrink-0" />
                ))}
              </div>
            </div>
            {/* Info skeleton */}
            <div className="space-y-4">
              <Skeleton className="h-4 w-40 rounded" />
              <Skeleton className="h-8 w-3/4 rounded" />
              <Skeleton className="h-4 w-48 rounded" />
              <Skeleton className="h-10 w-36 rounded" />
              <Skeleton className="h-20 w-full rounded" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---- Not found ----
  if (!product) {
    return (
      <div className="min-h-screen bg-ivory flex flex-col items-center justify-center gap-4">
        <h1 className="font-serif text-2xl font-semibold text-charcoal">Product not found</h1>
        <Link
          href="/products"
          className="font-sans text-sm font-medium text-forest underline underline-offset-4 hover:text-gold transition-colors"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  // Normalise images array — guard against undefined
  const fallbackImageUrl = getProductImageFallback(product.slug || slug);
  const images: { url: string; alt?: string; id?: string }[] =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : fallbackImageUrl
        ? [{ url: fallbackImageUrl, alt: product.name }]
        : [];

  // Build bundle products from related (first 2) + current product for FrequentlyBought
  const bundleProducts =
    relatedProducts.length >= 1
      ? [product, ...relatedProducts.slice(0, 2)].filter(Boolean)
      : [];

  return (
    <div className="min-h-screen bg-ivory overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">

        {/* ── Two-column product section ── */}
        <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] gap-8 lg:gap-10 mb-14">
          {/* Left — Image Gallery */}
          <motion.div
            data-reveal
            className="h-full w-full"
            initial={reduce ? false : { opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={revealViewport}
            transition={{ duration: reduce ? 0 : 0.45, ease: easeOut }}
          >
            <motion.div
              data-reveal
              className="h-full w-full"
              initial={reduce ? false : { scale: 0.98 }}
              whileInView={{ scale: 1 }}
              viewport={revealViewport}
              transition={{ duration: reduce ? 0 : 0.45, ease: easeOut }}
            >
              <ImageGallery images={images} productName={product.name} />
            </motion.div>
          </motion.div>

          {/* Right — Product Info */}
          <motion.div
            data-reveal
            className="h-full w-full"
            initial={reduce ? false : { opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={revealViewport}
            transition={{ duration: reduce ? 0 : 0.45, delay: reduce ? 0 : 0.08, ease: easeOut }}
          >
            <ProductInfo
              product={product}
              isWishlisted={isWishlisted}
              addToCartRef={addToCartRef}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
            />
            <OffersStrip className="mt-4" />
            <PincodeCheck />
          </motion.div>
        </div>

        {/* ── Product Tabs (full width) ── */}
        <motion.div
          data-reveal
          className="mb-14"
          initial={reduce ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={revealViewport}
          transition={{ duration: reduce ? 0 : 0.4, delay: 0, ease: easeOut }}
        >
          <ProductTabs
            product={product}
            reviews={product.reviews || []}
          />

        <PromotionalSlot placement="PRODUCT_PAGE" page={`/products/${product.slug}`} className="mb-14" />
        </motion.div>

        {/* ── Frequently Bought Together ── */}
        {bundleProducts.length > 1 && (
          <motion.div
            data-reveal
            className="mb-14"
            initial={reduce ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={revealViewport}
            transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.08, ease: easeOut }}
          >
            <FrequentlyBought
              products={bundleProducts}
              onAddAll={handleAddAllToCart}
            />
          </motion.div>
        )}

        {/* ── Related Products — horizontal scroll on mobile, 4-col grid on desktop ── */}
        {relatedProducts.length > 0 && (
          <motion.div
            data-reveal
            initial={reduce ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={revealViewport}
            transition={{
              duration: reduce ? 0 : 0.4,
              delay: reduce ? 0 : (bundleProducts.length > 1 ? 0.2 : 0.1),
              ease: easeOut,
            }}
          >
            <section className="space-y-6">
              <h2 className="font-serif font-semibold text-2xl text-charcoal">
                You May Also Like
              </h2>

              {/* Mobile: horizontal scroll */}
              <div className="flex lg:hidden gap-4 overflow-x-auto pb-3 snap-x snap-mandatory -mx-4 px-4">
                {relatedProducts.slice(0, 4).map((p, index) => (
                  <div key={p.id} className="flex-shrink-0 snap-start w-[200px]">
                    <motion.div
                      data-reveal
                      className="h-full w-full"
                      initial={reduce ? false : { opacity: 0, y: 28 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={revealViewport}
                      transition={{
                        duration: reduce ? 0 : 0.4,
                        delay: reduce ? 0 : (index % 3) * 0.1,
                        ease: easeOut,
                      }}
                    >
                    <ProductCard
                      product={{
                        id: p.id,
                        name: p.name,
                        slug: p.slug,
                        price: p.price,
                        comparePrice: p.compareAtPrice ?? null,
                        rating: p.averageRating,
                        reviewCount: p.reviewCount,
                        category: p.category?.name,
                        images: p.images,
                        featured: p.featured,
                      }}
                      onAddToCart={(card) =>
                        addItem({
                          id: card.id,
                          slug: card.slug,
                          name: card.name,
                          price: card.price,
                          image: card.images?.[0]?.url,
                          quantity: 1,
                        })
                      }
                    />
                    </motion.div>
                  </div>
                ))}
              </div>

              {/* Desktop: 4-col grid */}
              <div className="hidden lg:grid grid-cols-4 gap-6">
                {relatedProducts.slice(0, 4).map((p, index) => (
                  <motion.div
                    key={p.id}
                    data-reveal
                    className="h-full w-full"
                    initial={reduce ? false : { opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={revealViewport}
                    transition={{
                      duration: reduce ? 0 : 0.4,
                      delay: reduce ? 0 : (index % 3) * 0.1,
                      ease: easeOut,
                    }}
                  >
                  <ProductCard
                    product={{
                      id: p.id,
                      name: p.name,
                      slug: p.slug,
                      price: p.price,
                      comparePrice: p.compareAtPrice ?? null,
                      rating: p.averageRating,
                      reviewCount: p.reviewCount,
                      category: p.category?.name,
                      images: p.images,
                      featured: p.featured,
                    }}
                    onAddToCart={(card) =>
                      addItem({
                        id: card.id,
                        slug: card.slug,
                        name: card.name,
                        price: card.price,
                        image: card.images?.[0]?.url,
                        quantity: 1,
                      })
                    }
                  />
                  </motion.div>
                ))}
              </div>
            </section>
          </motion.div>
        )}
      </div>

      <RecentlyViewed excludeSlug={product.slug} className="mb-10" />

      {/* ── Sticky Add-to-Bag bar (mobile only) ── */}
      <StickyAddToBar
        productName={product.name}
        price={product.price}
        onAddToCart={() => handleAddToCart(1)}
        targetRef={addToCartRef}
      />
    </div>
  );
}
