'use client';

import { motion, useReducedMotion } from 'motion/react';

interface VaidyaBannerProps {
  title: string;
  subtitle?: string;
}

export function VaidyaBanner({ title, subtitle }: VaidyaBannerProps) {
  const reduce = useReducedMotion();

  return (
    <section className="relative isolate overflow-hidden border-b border-[#E7DCCB] bg-[#F5EFE6]">
      <motion.div
        aria-hidden="true"
        className="absolute -left-24 -top-32 h-80 w-80 rounded-full border border-[#C8A78B]/20"
        animate={reduce ? undefined : { scale: [1, 1.06, 1], x: [0, 10, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute -right-20 bottom-[-120px] h-72 w-72 rounded-full border border-gold-light/40"
        animate={reduce ? undefined : { scale: [1, 1.04, 1], y: [0, -8, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="mx-auto max-w-5xl px-5 py-10 text-center sm:px-6 md:py-14 lg:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.35, ease: 'easeOut' }}
          className="mx-auto mb-5 flex w-fit items-center gap-2 rounded-full border border-[#DCCDB8] bg-white/70 px-3.5 py-1.5"
        >
          <motion.span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-gold"
            animate={reduce ? undefined : { scale: [1, 1.35, 1], opacity: [1, 0.7, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-dark">
            The Vaidya suite
          </p>
        </motion.div>
        <motion.h1
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.35, ease: 'easeOut' }}
          className="mx-auto max-w-3xl font-serif text-4xl font-semibold leading-[1.08] tracking-[-0.02em] text-charcoal sm:text-5xl md:text-[58px]"
        >
          {title}
        </motion.h1>

        {subtitle && (
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.35, ease: 'easeOut', delay: reduce ? 0 : 0.08 }}
            className="mx-auto mt-5 max-w-2xl font-sans text-base leading-7 text-stone md:text-lg"
          >
            {subtitle}
          </motion.p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-stone">
          <span>Personalised guidance</span>
          <span className="hidden h-1 w-1 rounded-full bg-gold-light sm:block" aria-hidden="true" />
          <span>Ayurvedic expertise</span>
          <span className="hidden h-1 w-1 rounded-full bg-gold-light sm:block" aria-hidden="true" />
          <span>Private & secure</span>
        </div>
      </div>
    </section>
  );
}
