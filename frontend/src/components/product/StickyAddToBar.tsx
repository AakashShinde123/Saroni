'use client';

import { RefObject, useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface StickyAddToBarProps {
  productName: string;
  price: number;
  onAddToCart: () => void;
  targetRef: RefObject<HTMLButtonElement | null>;
}

export function StickyAddToBar({
  productName,
  price,
  onAddToCart,
  targetRef,
}: StickyAddToBarProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show sticky bar when the original button is NOT in view
        setVisible(!entry.isIntersecting);
      },
      { threshold: 0, rootMargin: '0px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [targetRef]);

  return (
    <div
      className={`lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border shadow-[0_-4px_16px_rgba(27,58,45,0.08)] transition-transform duration-300 ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
      aria-hidden={!visible}
    >
      <div className="flex items-center gap-3 px-4 py-3 safe-area-bottom">
        {/* Product name + price */}
        <div className="flex-1 min-w-0">
          <p className="font-sans text-xs text-stone truncate leading-tight">{productName}</p>
          <p className="font-sans font-semibold text-charcoal text-base leading-tight">
            ₹{price.toLocaleString()}
          </p>
        </div>

        {/* CTA */}
        <Button
          variant="primary"
          size="md"
          onClick={onAddToCart}
          className="flex-shrink-0"
        >
          <ShoppingBag size={18} />
          Add to Bag
        </Button>
      </div>
    </div>
  );
}
