'use client';

import { type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export const easeOut: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const revealViewport = { once: false, amount: 0.35 } as const;

export type RevealOptions = {
  y?: number;
  x?: number;
  scale?: number;
  delay?: number;
  duration?: number;
};

export function revealMotion(
  reduce: boolean | null,
  { y = 28, x = 0, scale = 1, delay = 0, duration = 0.75 }: RevealOptions = {},
) {
  return {
    'data-reveal': true,
    initial: reduce ? (false as const) : { opacity: 0, y, x, scale },
    whileInView: { opacity: 1, y: 0, x: 0, scale: 1 },
    viewport: revealViewport,
    transition: { duration, delay, ease: easeOut },
  };
}

type RevealProps = RevealOptions & {
  children: ReactNode;
  className?: string;
};

export function Reveal({ children, className, ...options }: RevealProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div className={className} {...revealMotion(reduce, options)}>
      {children}
    </motion.div>
  );
}
