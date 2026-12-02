'use client';

import { type ReactNode, useRef, useEffect, useState, Children, cloneElement, isValidElement } from 'react';
import { twMerge } from 'tailwind-merge';

interface StaggerChildrenProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}

export function StaggerChildren({ children, className, staggerDelay = 0.04 }: StaggerChildrenProps) {
  const ref = useRef<HTMLDivElement>(null);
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

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setIsVisible(true);
      return;
    }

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

  return (
    <div ref={ref} className={className}>
      {Children.map(children, (child, i) => {
        if (isValidElement(child) && child.type === StaggerItem) {
          return cloneElement(child as React.ReactElement<any>, {
            _visible: isVisible,
            _mounted: mounted,
            _delay: i * staggerDelay,
          });
        }
        return child;
      })}
    </div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  _visible?: boolean;
  _mounted?: boolean;
  _delay?: number;
}

export function StaggerItem({ children, className, _visible = true, _mounted = false, _delay = 0 }: StaggerItemProps) {
  const shouldAnimate = _mounted && !_visible;

  return (
    <div
      className={twMerge(
        _mounted ? 'transition-all duration-400 ease-out' : '',
        shouldAnimate ? 'opacity-0 translate-y-5 scale-[0.97]' : 'opacity-100',
        className
      )}
      style={_delay > 0 && _mounted ? { transitionDelay: `${_delay * 1000}ms` } : undefined}
    >
      {children}
    </div>
  );
}
