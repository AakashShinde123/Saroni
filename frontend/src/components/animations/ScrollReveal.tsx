'use client';

import { type ReactNode, useRef, useEffect, useState } from 'react';
import { twMerge } from 'tailwind-merge';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right';
}

export function ScrollReveal({ children, className, delay = 0, direction = 'up' }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  // Start TRUE so SSR renders content visible. After hydration, we set to false
  // for elements not yet in viewport, then reveal them on scroll.
  const [mounted, setMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    setMounted(true);
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsVisible(true);
      return;
    }

    // Check if element is already in viewport
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setIsVisible(true);
      return;
    }

    // Not in viewport — hide it and observe
    setIsVisible(false);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform = {
    up: 'translate-y-6',
    left: '-translate-x-10',
    right: 'translate-x-10',
  }[direction];

  // Before mount (SSR + first paint): show everything visible
  // After mount: apply scroll reveal animation
  const shouldAnimate = mounted && !isVisible;

  return (
    <div
      ref={ref}
      className={twMerge(
        mounted ? 'transition-all duration-500 ease-out' : '',
        shouldAnimate ? `opacity-0 ${hiddenTransform}` : 'opacity-100',
        className
      )}
      style={delay > 0 && mounted ? { transitionDelay: `${delay * 1000}ms` } : undefined}
    >
      {children}
    </div>
  );
}
