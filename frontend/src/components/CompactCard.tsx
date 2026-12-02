"use client";

import Link from "next/link";
import { ProductStage } from "@/components/ProductStage";
import { Icon } from "@/components/ui/Icon";
import { PriceBlock, WishlistButton } from "@/components/ProductCard";
import { useCart } from "@/context/CartContext";
import { goalForProduct } from "@/lib/catalog";
import type { StoreProduct } from "@/lib/catalog";

/** Horizontal compact merchandising card (New Arrivals, wishlist, search) */
export function CompactCard({ product, className = "" }: { product: StoreProduct; className?: string }) {
  const { addItem } = useCart();
  const g = goalForProduct(product);
  return (
    <article className={`group relative flex items-center gap-4 rounded-[2rem] bg-white/75 p-4 ring-1 ring-forest/5 backdrop-blur transition hover:-translate-y-1 hover:bg-white hover:shadow-xl ${className}`}>
      <Link href={`/products/${product.slug}`} className="relative block h-28 w-28 shrink-0 sm:h-32 sm:w-32" aria-label={product.name}>
        {/* uniform studio stage (compact) — full photo, object-contain */}
        <ProductStage product={product} sizes="130px" radiusOverride="1.4rem" className="h-full w-full" />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="eyebrow text-[0.6rem]" style={{ color: g?.accent }}>{g?.name}</p>
        <h3 className="mt-1 font-serif text-lg leading-snug text-forest"><Link href={`/products/${product.slug}`}>{product.name}</Link></h3>
        <p className="text-xs text-charcoal/55">{product.size}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <PriceBlock price={product.price} mrp={product.mrp ?? product.compareAtPrice} />
          <div className="flex items-center gap-1.5">
            <WishlistButton product={product} className="!h-9 !w-9 !shadow-none ring-1 ring-forest/10" />
            <button
              type="button"
              aria-label={`Add ${product.name} to bag`}
              onClick={() => addItem({ id: product.id, slug: product.slug, name: product.name, price: product.price, compareAtPrice: product.compareAtPrice ?? product.mrp, image: product.imageUrl ?? undefined, images: product.images?.map((i) => ({ url: i.url })) })}
              className="grid h-9 w-9 place-items-center rounded-full bg-forest text-ivory transition hover:scale-110 hover:bg-botanical"
            >
              <Icon name="plus" size={18} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
