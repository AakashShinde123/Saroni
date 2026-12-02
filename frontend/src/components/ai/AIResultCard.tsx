'use client';

import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';
import { Skeleton } from '@/components/ui';
import { AIDisclaimer } from './AIDisclaimer';

interface AIResultCardProps {
  heading: string;
  interpretation: string;
  steps: string[];
  recommendations: {
    id: string;
    name: string;
    slug: string;
    price: number;
    images?: { url: string }[];
  }[];
  loading: boolean;
}

export function AIResultCard({
  heading,
  interpretation,
  steps,
  recommendations,
  loading,
}: AIResultCardProps) {
  if (loading) {
    return (
      <div className="bg-white border border-border rounded-card p-6 shadow-card space-y-4">
        <Skeleton className="h-7 w-2/3 rounded" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-4 w-full rounded" />
        <Skeleton className="h-4 w-5/6 rounded" />
        <Skeleton className="h-4 w-4/6 rounded" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="bg-white border border-border rounded-card p-6 shadow-card"
    >
      {/* Heading — Playfair Display 600 */}
      <h2 className="font-serif font-semibold text-charcoal text-2xl leading-snug mb-4">
        {heading}
      </h2>

      {/* Ayurvedic interpretation — italic, sage-tinted callout */}
      <div className="bg-forest-muted/10 rounded-xl px-5 py-4 mb-5 border border-forest-muted/20">
        <p className="font-serif italic text-forest text-base leading-relaxed">
          {interpretation}
        </p>
      </div>

      {/* Numbered steps */}
      {steps.length > 0 && (
        <ol className="space-y-3 mb-6">
          {steps.map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-forest text-ivory text-xs font-sans font-medium flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              <p className="font-sans text-sm text-charcoal leading-relaxed">{step}</p>
            </li>
          ))}
        </ol>
      )}

      {/* Mini product recommendations */}
      {recommendations.length > 0 && (
        <div className="space-y-2 mb-5">
          <p className="font-sans text-xs font-medium text-stone uppercase tracking-wider">
            Recommended Products
          </p>
          {recommendations.map((product) => (
            <div
              key={product.id}
              className="flex items-center gap-3 border border-border rounded-xl p-3 hover:border-forest transition-colors"
            >
              {product.images?.[0]?.url && (
                <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-ivory">
                  <img
                    src={product.images[0].url}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <Link
                  href={`/products/${product.slug}`}
                  className="font-sans font-medium text-sm text-charcoal hover:text-forest transition-colors block truncate"
                >
                  {product.name}
                </Link>
                <p className="font-sans text-xs text-stone mt-0.5">
                  &#8377;{product.price.toLocaleString('en-IN')}
                </p>
              </div>
              <Link
                href={`/products/${product.slug}`}
                className="p-2 rounded-lg bg-gold/10 hover:bg-gold/20 text-gold transition-colors flex-shrink-0"
                aria-label={`View ${product.name}`}
              >
                <ShoppingBag size={14} />
              </Link>
            </div>
          ))}
        </div>
      )}

      <AIDisclaimer />
    </motion.div>
  );
}
