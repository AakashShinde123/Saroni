'use client';

import { useState } from 'react';
import { ChevronDown, Tag, ArrowRight, Shield, RotateCcw, Leaf, Lock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface OrderSummaryProps {
  subtotal: number;
  shipping: number;
  total: number;
  onCheckout?: () => void;
  loading?: boolean;
  ctaText?: string;
  ctaHref?: string;
}

const trustItems = [
  { icon: Lock, label: 'Secure Payment', desc: '256-bit SSL encryption' },
  { icon: RotateCcw, label: 'Free Returns', desc: '15-day hassle-free returns' },
  { icon: Leaf, label: 'Ayurvedic Certified', desc: '100% authentic herbs' },
];

export function OrderSummary({
  subtotal,
  shipping,
  total,
  onCheckout,
  loading = false,
  ctaText = 'Proceed to Checkout',
  ctaHref,
}: OrderSummaryProps) {
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponApplying, setCouponApplying] = useState(false);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponApplying(true);
    // Placeholder – wire up coupon API later
    await new Promise((r) => setTimeout(r, 800));
    setCouponApplying(false);
  };

  const CheckoutButton = () => (
    <Button
      variant="primary"
      size="lg"
      className="w-full"
      loading={loading}
      onClick={onCheckout}
      {...(ctaHref ? { as: 'a', href: ctaHref } : {})}
    >
      {ctaText}
      <ArrowRight size={18} />
    </Button>
  );

  return (
    <div className="bg-white rounded-[12px] shadow-card p-6 flex flex-col gap-5">
      <h2 className="font-sans font-semibold text-charcoal text-lg">Order Summary</h2>

      {/* Line items */}
      <div className="space-y-3 text-sm font-sans">
        <div className="flex justify-between text-stone">
          <span>Subtotal</span>
          <span className="text-charcoal font-medium">₹{subtotal}</span>
        </div>

        <div className="flex justify-between text-stone">
          <span>Shipping</span>
          <span className={`font-medium ${shipping === 0 ? 'text-success' : 'text-charcoal'}`}>
            {shipping === 0 ? 'FREE' : `₹${shipping}`}
          </span>
        </div>

        {shipping > 0 && subtotal < 500 && (
          <p className="text-xs text-forest bg-forest/5 rounded-md px-3 py-2">
            Add <span className="font-semibold">₹{500 - subtotal}</span> more for free shipping!
          </p>
        )}

        <div className="border-t border-border pt-3 flex justify-between items-baseline">
          <span className="font-sans font-semibold text-charcoal">Total</span>
          <span className="font-sans font-semibold text-charcoal" style={{ fontSize: 24 }}>
            ₹{total}
          </span>
        </div>
      </div>

      {/* Apply Coupon */}
      <div className="border border-border rounded-lg overflow-hidden">
        <button
          onClick={() => setCouponOpen((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-sans font-medium text-stone hover:text-forest transition-colors"
        >
          <span className="flex items-center gap-2">
            <Tag size={15} />
            Apply Coupon
          </span>
          <ChevronDown
            size={15}
            className={`transition-transform duration-200 ${couponOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {couponOpen && (
          <div className="px-4 pb-4 border-t border-border flex gap-2">
            <Input
              placeholder="Enter coupon code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="text-sm py-2 flex-1"
            />
            <Button
              variant="secondary"
              size="sm"
              loading={couponApplying}
              onClick={handleApplyCoupon}
              className="flex-shrink-0 mt-0 self-start mt-[2px]"
            >
              Apply
            </Button>
          </div>
        )}
      </div>

      {/* CTA */}
      {ctaHref ? (
        <a href={ctaHref} className="block w-full">
          <Button variant="primary" size="lg" className="w-full" loading={loading}>
            {ctaText}
            <ArrowRight size={18} />
          </Button>
        </a>
      ) : (
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          loading={loading}
          onClick={onCheckout}
        >
          {ctaText}
          <ArrowRight size={18} />
        </Button>
      )}

      {/* Trust icons */}
      <div className="border-t border-border pt-4 space-y-3">
        {trustItems.map(({ icon: Icon, label, desc }) => (
          <div key={label} className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-forest/8 flex items-center justify-center flex-shrink-0">
              <Icon size={15} className="text-forest" />
            </div>
            <div>
              <p className="text-xs font-sans font-semibold text-charcoal leading-none">{label}</p>
              <p className="text-xs text-stone mt-0.5 leading-none">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
