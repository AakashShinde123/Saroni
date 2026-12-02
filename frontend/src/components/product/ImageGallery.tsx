'use client';

import { useState, useRef, TouchEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Packshot } from '@/components/Packshot';

interface ProductImage {
  url: string;
  alt?: string;
  id?: string;
}

interface ImageGalleryProps {
  images: ProductImage[];
  productName?: string;
  productSlug?: string;
  categorySlug?: string;
}

export function ImageGallery({ images, productName = 'Product', productSlug, categorySlug }: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);
  const reduce = useReducedMotion();

  const usableImages = images.filter((img) => img.url && !failedUrls.includes(img.url));
  const currentImage = usableImages[activeIndex];
  const hasMultiple = usableImages.length > 1;

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    const delta = touchStartX.current - touchEndX.current;
    if (Math.abs(delta) > 40) {
      if (delta > 0) {
        // swipe left — next
        setActiveIndex((prev) => (prev + 1) % usableImages.length);
      } else {
        // swipe right — prev
        setActiveIndex((prev) => (prev - 1 + usableImages.length) % usableImages.length);
      }
    }
  };

  const markFailed = (url: string) => {
    setFailedUrls((prev) => (prev.includes(url) ? prev : [...prev, url]));
    setActiveIndex(0);
  };

  return (
    <div className="space-y-3">
      {/* Main image */}
      <div
        className="relative aspect-square bg-forest-pale/35 border border-forest-pale rounded-3xl overflow-hidden group"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {currentImage?.url ? (
          <AnimatePresence mode="wait" initial={false}>
            <motion.img
              key={currentImage.url}
              src={currentImage.url}
              alt={currentImage.alt || productName}
              onError={() => markFailed(currentImage.url)}
              initial={reduce ? false : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: -12 }}
              transition={{ duration: reduce ? 0 : 0.28, ease: 'easeOut' }}
              className="absolute inset-0 w-full h-full object-contain p-5 sm:p-8 transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
            />
          </AnimatePresence>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Packshot
              product={{
                id: 'gallery',
                name: productName,
                slug: productSlug ?? 'product',
                price: 0,
                imageUrl: null,
                badge: null,
                form: '',
                size: '',
                tagline: '',
                category: categorySlug ? { name: '', slug: categorySlug } : null,
              }}
              className="w-[62%] max-w-[380px]"
            />
          </div>
        )}

        {/* Mobile dot indicators */}
        {hasMultiple && (
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 lg:hidden">
            {usableImages.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                aria-pressed={i === activeIndex}
                aria-label={`View image ${i + 1}`}
                className={`min-w-3 min-h-3 rounded-full transition-all duration-200 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 ${
                  i === activeIndex ? 'bg-gold w-4' : 'bg-gold/30'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Thumbnail strip — hidden on mobile, shown on lg+ */}
      {hasMultiple && (
        <div className="hidden lg:flex gap-2.5 overflow-x-auto pb-1">
          {usableImages.map((img, i) => (
            <button
              key={img.id || i}
              onClick={() => setActiveIndex(i)}
              aria-pressed={i === activeIndex}
              className={`flex-shrink-0 w-[76px] h-[76px] rounded-xl overflow-hidden border-2 bg-white transition-all duration-200 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 ${
                i === activeIndex
                  ? 'border-forest shadow-soft'
                  : 'border-border hover:border-forest-muted'
              }`}
            >
              {img.url ? (
                <img
                  src={img.url}
                  alt={img.alt || `${productName} ${i + 1}`}
                  onError={() => markFailed(img.url)}
                  className="w-full h-full object-contain p-1.5"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-ivory">
                  <Packshot product={{ id: 't', name: productName, slug: productSlug ?? 'p', price: 0, imageUrl: null, badge: null, form: '', size: '', tagline: '', category: null }} className="w-full h-full p-1" />
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Mobile: horizontal swipeable thumbnails */}
      {hasMultiple && (
        <div className="flex lg:hidden gap-2.5 overflow-x-auto pb-1 snap-x snap-mandatory">
          {usableImages.map((img, i) => (
            <button
              key={img.id || i}
              onClick={() => setActiveIndex(i)}
              aria-pressed={i === activeIndex}
              className={`flex-shrink-0 snap-start w-16 h-16 rounded-xl overflow-hidden border-2 bg-white transition-all duration-200 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 ${
                i === activeIndex
                  ? 'border-forest shadow-soft'
                  : 'border-border hover:border-forest-muted'
              }`}
            >
              {img.url ? (
                <img
                  src={img.url}
                  alt={img.alt || `${productName} ${i + 1}`}
                  onError={() => markFailed(img.url)}
                  className="w-full h-full object-contain p-1"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-ivory">
                  <Packshot product={{ id: 't', name: productName, slug: productSlug ?? 'p', price: 0, imageUrl: null, badge: null, form: '', size: '', tagline: '', category: null }} className="w-full h-full p-1" />
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
