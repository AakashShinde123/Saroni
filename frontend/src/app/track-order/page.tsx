'use client';

import { useState } from 'react';
import { Search, Package } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Tracking lookup logic handled via account orders page for authenticated users
    if (orderNumber.trim()) {
      window.location.href = `/orders?q=${encodeURIComponent(orderNumber.trim())}`;
    }
  };

  return (
    <div className="min-h-screen bg-ivory font-sans">

      {/* Header */}
      <section className="bg-forest py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gold text-xs uppercase tracking-[0.2em] font-sans mb-3">Delivery</p>
          <h1 className="font-serif text-5xl text-ivory">Track Your Order</h1>
        </div>
      </section>

      {/* Track Form */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-lg mx-auto text-center">

            <div className="w-16 h-16 bg-forest/5 border border-border rounded-full flex items-center justify-center mx-auto mb-6">
              <Package size={28} className="text-forest" />
            </div>

            <h2 className="font-serif text-2xl text-charcoal mb-2">Where is my order?</h2>
            <p className="text-stone text-sm mb-8 leading-relaxed">
              Enter your order number below to check the current delivery status.
            </p>

            <form onSubmit={handleSearch} className="flex gap-3">
              <Input
                placeholder="e.g. WN1234567"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="flex-1"
              />
              <Button type="submit" aria-label="Track order">
                <Search size={18} />
                <span className="hidden sm:inline">Track</span>
              </Button>
            </form>

            <p className="text-stone text-xs mt-4 leading-relaxed">
              Your order number was sent via SMS and email after placing your order.
            </p>

            <div className="mt-10 pt-8 border-t border-border">
              <p className="text-stone text-sm">
                Signed in?{' '}
                <a href="/orders" className="text-forest hover:text-gold underline underline-offset-4 transition-colors">
                  View all your orders
                </a>{' '}
                from your account.
              </p>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
