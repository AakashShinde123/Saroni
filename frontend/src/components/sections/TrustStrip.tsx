'use client';

import { Shield, Award, Truck, Leaf } from 'lucide-react';

const trustItems = [
  { icon: Leaf, text: '100% Ayurvedic' },
  { icon: Shield, text: 'Quality Assured' },
  { icon: Truck, text: 'Free Shipping ₹500+' },
  { icon: Award, text: 'Ancient Formulations' },
];

export function TrustStrip() {
  return (
    <section className="border-y border-border bg-white py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap justify-center gap-6 md:gap-12">
          {trustItems.map((item) => (
            <div key={item.text} className="flex items-center gap-2">
              <item.icon size={18} className="text-gold-dark" />
              <span className="font-sans text-sm font-medium text-charcoal">{item.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
