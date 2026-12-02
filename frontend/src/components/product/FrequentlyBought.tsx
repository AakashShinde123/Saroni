'use client';

import { useState } from 'react';
import { Packshot } from '@/components/Packshot';
import { Plus, ShoppingBag, Package } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface BundleProduct {
  id: string;
  name: string;
  price: number;
  slug?: string;
  images?: { url: string; alt?: string }[];
}

interface FrequentlyBoughtProps {
  products: BundleProduct[];
  onAddAll: (productIds: string[]) => void;
}

export function FrequentlyBought({ products, onAddAll }: FrequentlyBoughtProps) {
  if (!products || products.length === 0) return null;

  const bundleTotal = products.reduce((sum, p) => sum + p.price, 0);
  const productIds = products.map((p) => p.id);

  return (
    <section className="space-y-5">
      {/* Heading */}
      <h2 className="font-serif font-medium text-[24px] text-charcoal leading-tight">
        Complete Your Routine
      </h2>

      {/* Product row */}
      <div className="flex items-center gap-3 flex-wrap">
        {products.map((product, index) => (
          <div key={product.id} className="flex items-center gap-3">
            {/* Product card */}
            <div className="flex flex-col items-center gap-2 text-center w-[96px]">
              <div className="w-24 h-24 rounded-xl border border-border bg-ivory overflow-hidden flex items-center justify-center flex-shrink-0">
                <FallbackThumb product={product} />
              </div>
              <p className="font-sans text-xs text-charcoal leading-tight line-clamp-2 w-full">
                {product.name}
              </p>
              <p className="font-sans font-semibold text-xs text-gold">
                ₹{product.price.toLocaleString()}
              </p>
            </div>

            {/* Plus sign between products */}
            {index < products.length - 1 && (
              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gold/10 flex items-center justify-center">
                <Plus size={14} className="text-gold" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Bundle CTA */}
      <div className="flex items-center gap-4 flex-wrap">
        <div>
          <p className="font-sans text-xs text-stone">Bundle total</p>
          <p className="font-sans font-semibold text-lg text-charcoal">
            ₹{bundleTotal.toLocaleString()}
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => onAddAll(productIds)}
          className="flex-1 sm:flex-none"
        >
          <ShoppingBag size={18} />
          Add All to Bag
        </Button>
      </div>
    </section>
  );
}

/** Thumbnail with graceful placeholder fallback when the product image is missing. */
function FallbackThumb({ product }: { product: { id: string; name: string; slug?: string; images?: { url: string; alt?: string }[] } }) {
  const [failed, setFailed] = useState(false);
  const url = product.images?.[0]?.url;
  if (url && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={product.images?.[0]?.alt || product.name}
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    );
  }
  return (
    <Packshot
      product={{ id: product.id, name: product.name, slug: product.slug ?? 'product', price: 0, imageUrl: null, badge: null, form: '', size: '', tagline: '', category: null }}
      className="w-full h-full"
    />
  );
}
