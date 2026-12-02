'use client';

import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, Trash2, Package } from 'lucide-react';
import Link from 'next/link';

interface CartItemData {
  id: string;
  slug?: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  quantity: number;
  image?: string;
  variant?: string;
}

interface CartItemProps {
  item: CartItemData;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

export function CartItem({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  const linePrice = item.price * item.quantity;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden' }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="bg-white rounded-[12px] shadow-card p-4 sm:p-5 flex gap-4"
    >
      {/* Thumbnail */}
      <Link
        href={item.slug ? `/products/${item.slug}` : '/products'}
        className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-ivory border border-border"
      >
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-8 h-8 text-muted" />
          </div>
        )}
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={item.slug ? `/products/${item.slug}` : '/products'}
              className="font-sans font-medium text-charcoal hover:text-forest transition-colors leading-snug line-clamp-2"
            >
              {item.name}
            </Link>
            {item.variant && (
              <p className="text-sm text-stone mt-0.5">{item.variant}</p>
            )}
          </div>
          {/* Remove button */}
          <button
            onClick={() => onRemove(item.id)}
            aria-label="Remove item"
            className="flex-shrink-0 p-1.5 text-muted hover:text-destructive hover:bg-red-50 rounded-md transition-all duration-150"
          >
            <Trash2 size={16} />
          </button>
        </div>

        {/* Price row */}
        <div className="flex items-center gap-2 mt-1">
          <span className="font-sans font-semibold text-charcoal">₹{item.price}</span>
          {item.compareAtPrice && item.compareAtPrice > item.price && (
            <span className="text-sm text-muted line-through">₹{item.compareAtPrice}</span>
          )}
        </div>

        {/* Quantity + line price */}
        <div className="flex items-center justify-between mt-3">
          {/* Quantity selector */}
          <div className="flex items-center border border-border rounded-lg overflow-hidden">
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              aria-label="Decrease quantity"
              className="w-11 h-11 flex items-center justify-center text-forest hover:bg-forest hover:text-white transition-colors"
            >
              <Minus size={15} />
            </button>
            <span className="px-3 min-w-[36px] text-center font-sans font-medium text-charcoal text-sm">
              {item.quantity}
            </span>
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              aria-label="Increase quantity"
              className="w-11 h-11 flex items-center justify-center text-forest hover:bg-forest hover:text-white transition-colors"
            >
              <Plus size={15} />
            </button>
          </div>

          {/* Line price */}
          <span className="font-sans font-semibold text-charcoal text-base">
            ₹{linePrice}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// Wrapper to use with AnimatePresence
export function CartItemList({
  items,
  onUpdateQuantity,
  onRemove,
}: {
  items: CartItemData[];
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <AnimatePresence initial={false}>
      {items.map((item) => (
        <CartItem
          key={item.id}
          item={item}
          onUpdateQuantity={onUpdateQuantity}
          onRemove={onRemove}
        />
      ))}
    </AnimatePresence>
  );
}
