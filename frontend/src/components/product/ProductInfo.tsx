'use client';

import { RefObject, useState } from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag, Minus, Plus, Truck, Shield, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StarRating } from '@/components/ui/StarRating';
import { PincodeCheck } from './PincodeCheck';
import { normalizeIngredients } from './normalizeIngredients';

interface Ingredient {
  name: string;
  icon?: string;
}

interface ProductInfoProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    compareAtPrice?: number;
    averageRating?: number;
    reviewCount?: number;
    shortDescription?: string;
    description?: string;
    ingredients?: (string | Ingredient)[] | Record<string, unknown> | string | null;
    benefits?: string[];
    stock?: number;
    category?: {
      name: string;
      slug: string;
    };
  };
  isWishlisted?: boolean;
  addToCartRef?: RefObject<HTMLButtonElement>;
  onAddToCart: (quantity: number) => void;
  onToggleWishlist: () => void;
}

export function ProductInfo({
  product,
  isWishlisted = false,
  addToCartRef,
  onAddToCart,
  onToggleWishlist,
}: ProductInfoProps) {
  const [quantity, setQuantity] = useState(1);

  const {
    name,
    price,
    compareAtPrice,
    averageRating = 4.8,
    reviewCount = 0,
    shortDescription,
    ingredients = [],
    stock,
    category,
  } = product;

  const discount =
    compareAtPrice && compareAtPrice > price
      ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
      : 0;

  const emiAmount = price > 500 ? Math.round(price / 3) : null;

  const outOfStock = stock === 0;

  const normalizedIngredients: Ingredient[] = normalizeIngredients(ingredients);

  return (
    <div className="space-y-6 rounded-2xl border border-forest-pale bg-white p-5 shadow-card sm:p-7 lg:p-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-sans text-xs text-stone">
        <Link href="/" className="hover:text-gold transition-colors">Home</Link>
        <span aria-hidden="true" className="text-moss">/</span>
        {category && (
          <>
            <Link href={`/categories/${category.slug}`} className="hover:text-gold transition-colors">
              {category.name}
            </Link>
            <span aria-hidden="true" className="text-moss">/</span>
          </>
        )}
        <span className="text-charcoal truncate max-w-[180px]">{name}</span>
      </nav>

      {/* Product name */}
      <h1 className="font-serif font-medium text-4xl sm:text-5xl text-charcoal leading-[1.08] tracking-tight">{name}</h1>

      {/* Micro social proof */}
      <div className="flex items-center gap-2 flex-wrap">
        {averageRating > 0 && (
          <span className="inline-flex items-center gap-2 rounded-full bg-ivory px-3 py-1.5">
            <StarRating rating={averageRating} size={15} />
            <span className="font-sans text-sm font-medium text-charcoal">{averageRating.toFixed(1)}</span>
          </span>
        )}
        <span className="font-sans text-sm text-stone">
          {reviewCount > 0 ? `${reviewCount.toLocaleString()} reviews` : 'No reviews yet'}
        </span>
      </div>

      {/* Price block */}
      <div className="border-y border-border py-5">
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="font-serif font-semibold text-4xl text-charcoal leading-none tabular-nums">
            ₹{price.toLocaleString('en-IN')}
          </span>
          {compareAtPrice && compareAtPrice > price && (
            <span className="font-sans text-base text-stone/80 line-through">
              ₹{compareAtPrice.toLocaleString('en-IN')}
            </span>
          )}
          {discount > 0 && (
            <Badge variant="success">Save {discount}%</Badge>
          )}
        </div>
        {emiAmount && (
          <p className="font-sans text-sm text-stone mt-2">
            Pay later from ₹{emiAmount}/month
          </p>
        )}
      </div>

      {/* Short description */}
      {shortDescription && (
        <p className="font-sans text-base text-stone leading-relaxed">{shortDescription}</p>
      )}

      {/* Ingredients pills */}
      {normalizedIngredients.length > 0 && (
        <div className="space-y-2">
          <p className="font-sans text-xs font-semibold text-forest uppercase tracking-[0.16em]">Key Ingredients</p>
          <div className="flex flex-wrap gap-2">
            {normalizedIngredients.slice(0, 6).map((ing, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-forest-pale/60 border border-forest-pale font-sans text-sm text-charcoal"
              >
                {ing.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Quantity selector */}
      <div className="space-y-1.5">
        <p className="font-sans text-xs font-semibold text-forest uppercase tracking-[0.16em]">Quantity</p>
        <div className="inline-flex items-center border border-border rounded-xl overflow-hidden bg-white">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="min-w-11 min-h-11 px-3 text-forest hover:bg-forest-pale/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
            aria-label="Decrease quantity"
          >
            <Minus size={16} />
          </button>
          <span aria-live="polite" className="px-4 font-sans font-semibold text-charcoal min-w-[48px] text-center tabular-nums">
            {quantity}
          </span>
          <button
            onClick={() => setQuantity((q) => q + 1)}
            className="min-w-11 min-h-11 px-3 text-forest hover:bg-forest-pale/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
            aria-label="Increase quantity"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      {/* Stock status */}
      {stock !== undefined && (
        <div>
          {stock > 0 && stock <= 10 ? (
            <p className="font-sans text-sm text-gold-dark font-semibold">Only {stock} left in stock — order soon</p>
          ) : stock === 0 ? (
            <p className="font-sans text-sm text-destructive font-medium">Currently out of stock</p>
          ) : (
            <p className="font-sans text-sm text-success font-medium">In Stock</p>
          )}
        </div>
      )}

      {/* CTA buttons */}
      <div className="space-y-3">
        <Button
          ref={addToCartRef}
          variant="primary"
          size="lg"
          disabled={outOfStock}
          onClick={() => onAddToCart(quantity)}
          className="w-full min-h-14 text-base shadow-soft transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none"
        >
          <ShoppingBag size={20} />
          {outOfStock ? 'Out of Stock' : 'Add to Bag'}
        </Button>
        <Button
          variant="ghost"
          size="md"
          onClick={onToggleWishlist}
          className="w-full min-h-12 border border-border text-stone hover:border-forest-muted hover:text-forest transition-colors"
        >
          <Heart
            size={18}
            className={isWishlisted ? 'fill-destructive text-destructive' : ''}
          />
          {isWishlisted ? 'Saved to Wishlist' : 'Add to Wishlist'}
        </Button>
      </div>

      {/* Pincode check */}
      <PincodeCheck />

      {/* Trust strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-5 border-t border-border">
        <div className="flex items-center gap-2 text-stone font-sans text-xs leading-snug">
          <Truck size={17} className="text-forest flex-shrink-0" />
          <span>Free shipping above ₹500</span>
        </div>
        <div className="flex items-center gap-2 text-stone font-sans text-xs leading-snug">
          <Shield size={17} className="text-forest flex-shrink-0" />
          <span>100% Ayurvedic</span>
        </div>
        <div className="flex items-center gap-2 text-stone font-sans text-xs leading-snug">
          <RotateCcw size={17} className="text-forest flex-shrink-0" />
          <span>Easy 7-day returns</span>
        </div>
      </div>
    </div>
  );
}
