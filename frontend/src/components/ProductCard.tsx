"use client";

import Link from "next/link";
import { useState } from "react";
import { ProductStage } from "@/components/ProductStage";
import { useCardConfig } from "@/components/design/DesignProvider";
import { Icon } from "@/components/ui/Icon";
import { useCart } from "@/context/CartContext";
import { wishlistApi } from "@/lib/api";
import { goalForProduct } from "@/lib/catalog";
import { discountPct, inr } from "@/lib/format";
import type { StoreProduct } from "@/lib/catalog";

export function WishlistButton({ product, className = "" }: { product: Pick<StoreProduct, "id" | "name">; className?: string }) {
  const [on, setOn] = useState(false);
  const [pop, setPop] = useState(0);
  const [busy, setBusy] = useState(false);
  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (on) await wishlistApi.remove(product.id);
      else await wishlistApi.add(product.id);
      setOn(!on);
      setPop((p) => p + 1);
    } catch {
      // wishlist requires an account — surface via link to login
      window.location.href = "/auth/login?redirect=/wishlist";
      return;
    } finally {
      setBusy(false);
    }
  };
  return (
    <button
      type="button"
      aria-label={on ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
      aria-pressed={on}
      onClick={toggle}
      className={`grid h-11 w-11 place-items-center rounded-full bg-white/85 shadow-md backdrop-blur transition hover:scale-110 ${on ? "text-terracotta" : "text-forest"} ${className}`}
    >
      <span key={pop} className={pop ? "pop" : ""}>
        <Icon name="heart" size={20} filled={on} />
      </span>
    </button>
  );
}

export function AddToBagButton({ product, qty = 1, className = "", label = "Add to bag" }: { product: StoreProduct; qty?: number; className?: string; label?: string }) {
  const { addItem } = useCart();
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const out = (product.stock ?? product.stockQuantity ?? 1) <= 0;
  return (
    <button
      type="button"
      disabled={out || state === "busy"}
      onClick={() => {
        setState("busy");
        addItem({ id: product.id, slug: product.slug, name: product.name, price: product.price, compareAtPrice: product.compareAtPrice ?? product.mrp, image: product.imageUrl ?? undefined, images: product.images?.map((i) => ({ url: i.url })) }, qty);
        setState("done");
        setTimeout(() => setState("idle"), 1800);
      }}
      className={`btn ${state === "done" ? "bg-botanical text-ivory" : "btn-forest"} disabled:opacity-60 ${className}`}
    >
      {out ? "Out of stock" : state === "done" ? (<><Icon name="check" size={18} strokeWidth={2.4} /> Added</>) : state === "busy" ? "Adding…" : (<><Icon name="bag" size={18} /> {label}</>)}
    </button>
  );
}

const DISCOUNT_BADGE: Record<string, string> = {
  gold: "bg-champagne/70 text-forest",
  green: "bg-botanical/15 text-forest",
  pink: "bg-rose text-forest",
};

export function PriceBlock({ price, mrp, size = "md", priceColor, badgeStyle }: { price: number; mrp?: number | null; size?: "md" | "lg"; priceColor?: string; badgeStyle?: string }) {
  const off = discountPct(price, mrp);
  return (
    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
      <span className={`font-serif font-medium text-forest ${size === "lg" ? "text-4xl" : "text-2xl"}`} style={priceColor ? { color: priceColor } : undefined}>{inr(price)}</span>
      {off > 0 && mrp ? (
        <>
          <span className="text-sm text-charcoal/50 line-through">{inr(mrp)}</span>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold text-forest ${DISCOUNT_BADGE[badgeStyle ?? "gold"] ?? DISCOUNT_BADGE.gold}`}>{off}% off</span>
        </>
      ) : null}
    </div>
  );
}

export function ProductCard({ product, className = "", tone }: { product: StoreProduct; className?: string; tone?: "light" | "dark" }) {
  const g = goalForProduct(product);
  const cfg = useCardConfig(product.category?.slug ?? null);
  const badgePos = cfg.badgePosition === "top-right" ? "right-3 top-3" : "left-3 top-3";
  const wishPos = cfg.wishlistPosition === "top-left" ? "left-3 top-3" : "right-3 top-3";
  return (
    <article className={`group relative flex flex-col ${className}`}>
      <div className="relative">
        <Link href={`/products/${product.slug}`} className="relative block aspect-[1/1.05]" aria-label={product.name}>
          {/* two-layer stage: decorative background + transparent packshot (Design Studio config) */}
          <ProductStage product={product} sizes="(min-width:1024px) 320px, 70vw" className="h-full w-full" />
        </Link>
        {product.badge && (
          <span className={`absolute ${badgePos} rounded-full bg-forest px-3.5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ivory`}>{product.badge}</span>
        )}
        <WishlistButton product={product} className={`absolute ${wishPos}`} />
      </div>
      <div className="mt-5 flex flex-1 flex-col px-1">
        <p className="eyebrow text-[0.66rem]" style={{ color: g?.accent }}>{g?.name}{product.form && product.form !== g?.name ? ` · ${product.form}` : ""}</p>
        <h3 className={`mt-2 font-serif text-[1.35rem] leading-snug ${tone === "dark" ? "text-ivory" : "text-forest"}`}>
          <Link href={`/products/${product.slug}`} className="decoration-champagne underline-offset-4 hover:underline hover:decoration-2">{product.name}</Link>
        </h3>
        <p className={`mt-1 line-clamp-2 text-sm ${tone === "dark" ? "text-ivory/70" : "text-charcoal/65"}`}>{product.tagline || product.shortDescription || ""}</p>
        <div className="mt-3"><PriceBlock price={product.price} mrp={product.mrp ?? product.compareAtPrice} priceColor={cfg.priceColor} badgeStyle={cfg.discountBadgeStyle} /></div>
        <AddToBagButton product={product} className="mt-4 w-full" />
      </div>
    </article>
  );
}
