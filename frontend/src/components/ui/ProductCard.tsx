'use client';

import { ProductCard as CanonicalProductCard } from '@/components/ProductCard';
import type { StoreProduct } from '@/lib/catalog';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    comparePrice?: number | null;
    rating?: number;
    reviewCount?: number;
    category?: string;
    images?: { url: string }[];
    featured?: boolean;
  };
  onAddToCart?: (product: ProductCardProps['product']) => void;
  onToggleWishlist?: (productId: string) => void;
  isWishlisted?: boolean;
  revealImage?: boolean;
  revealDelay?: number;
}

import { derivePresentation } from '@/lib/product-images';

/**
 * Consolidated card adapter (spec PART 3): all product cards render through the
 * single canonical ProductCard (components/ProductCard.tsx) which owns the
 * two-layer ProductImageStage, wishlist, badges, pricing and CTA. This wrapper
 * only normalises legacy prop shapes so existing call sites stay stable.
 */
export function ProductCard({ product, revealDelay }: ProductCardProps) {
  const normalized = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: Number(product.price ?? 0),
    mrp: product.comparePrice ?? undefined,
    compareAtPrice: product.comparePrice ?? undefined,
    images: product.images ?? [],
    imageUrl: product.images?.[0]?.url ?? undefined,
    category: product.category
      ? { name: product.category, slug: product.category.toLowerCase().replace(/[^a-z0-9]+/g, '-') }
      : null,
    categoryName: product.category,
    rating: product.rating,
    reviewCount: product.reviewCount,
    stock: 99,
    badge: product.featured ? 'Featured' : undefined,
    presentation: derivePresentation(product.images?.[0]?.url ?? undefined),
  } as unknown as StoreProduct;
  return <CanonicalProductCard product={normalized} />;
}
