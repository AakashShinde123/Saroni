'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ShoppingBag, ArrowLeft, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { CartItem } from '@/components/cart/CartItem';
import { OrderSummary } from '@/components/cart/OrderSummary';
import { Button } from '@/components/ui/Button';
import { shippingFor } from '@/lib/format';

function EmptyCart() {
  return (
    <div className="min-h-screen bg-ivory flex flex-col items-center justify-center px-4 py-20">
      {/* Botanical leaf SVG */}
      <div className="mb-8 opacity-30">
        <svg
          className="text-forest"
          width="96"
          height="96"
          viewBox="0 0 96 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M48 88C48 88 16 68 16 40C16 24.536 30.536 12 48 12C65.464 12 80 24.536 80 40C80 68 48 88 48 88Z"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M48 12V88"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="4 4"
          />
          <path
            d="M48 40C38 34 28 36 22 42"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M48 56C58 50 68 52 74 58"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <h1 className="font-serif text-display text-charcoal text-center mb-3">
        Your bag is empty
      </h1>
      <p className="font-sans text-stone text-center max-w-xs mb-8">
        Discover our curated collection of Ayurvedic wellness products.
      </p>

      <Link href="/products">
        <Button variant="primary" size="lg">
          Shop Now
        </Button>
      </Link>
    </div>
  );
}

export default function CartPage() {
  const { items, subtotal, itemCount, updateQuantity, removeItem, clearCart } = useCart();

  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  if (items.length === 0) {
    return <EmptyCart />;
  }

  return (
    <div className="min-h-screen bg-ivory">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Back link */}
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm font-sans text-stone hover:text-forest transition-colors mb-6"
        >
          <ArrowLeft size={16} />
          Continue Shopping
        </Link>

        {/* Page heading */}
        <div className="flex items-baseline justify-between mb-8">
          <h1 className="font-sans font-semibold text-charcoal text-2xl sm:text-3xl">
            Shopping Cart
            <span className="ml-2 text-base font-normal text-stone">
              ({itemCount} item{itemCount !== 1 ? 's' : ''})
            </span>
          </h1>

          <button
            onClick={clearCart}
            className="flex items-center gap-1.5 text-sm font-sans text-muted hover:text-destructive transition-colors"
          >
            <Trash2 size={14} />
            Clear all
          </button>
        </div>

        {/* Desktop 65/35 grid | Mobile stacked */}
        <div className="flex flex-col lg:grid lg:grid-cols-[1fr_380px] gap-6 lg:gap-8 items-start">
          {/* Cart items column */}
          <div className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeItem}
                />
              ))}
            </AnimatePresence>
          </div>

          {/* Order summary column – sticky on desktop */}
          <div className="lg:sticky lg:top-24 w-full">
            <OrderSummary
              subtotal={subtotal}
              shipping={shipping}
              total={total}
              ctaHref="/checkout"
              ctaText="Proceed to Checkout"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
