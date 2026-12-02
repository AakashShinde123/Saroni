'use client';

import Link from 'next/link';
import { Button } from '@/components/ui';
import { Leaf } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16 bg-dew">
      <div className="max-w-md w-full text-center space-y-5 bg-white border border-forest-pale rounded-card p-8 shadow-soft">
        <div className="w-14 h-14 mx-auto rounded-full bg-forest-pale flex items-center justify-center text-forest">
          <Leaf size={28} />
        </div>
        <div className="space-y-2">
          <p className="font-sans text-xs font-semibold uppercase tracking-widest text-leaf">
            404 · Page Not Found
          </p>
          <h1 className="font-serif text-3xl font-bold text-forest-dark">
            Lost in the Forest
          </h1>
          <p className="font-sans text-sm text-stone">
            The page you&apos;re looking for doesn&apos;t exist or may have moved.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/products">
            <Button size="md">Browse Products</Button>
          </Link>
          <Link href="/">
            <Button variant="secondary" size="md">Back Home</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
