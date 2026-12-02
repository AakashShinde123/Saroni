'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import { Button } from '@/components/ui';
import { Leaf, Shield, Award } from 'lucide-react';
import { revealMotion } from '@/components/motion/reveal';

export function Hero() {
  const reduce = useReducedMotion();

  return (
    <section className="relative isolate min-h-[540px] overflow-hidden bg-ivory lg:min-h-[600px]">
      <Image
        src="/hero-wellness.png"
        alt="Saroni Ayurvedic wellness products for skin, joint care, and vitality"
        fill
        priority
        quality={90}
        sizes="100vw"
        className="object-cover object-[66%_center] blur-[3px] scale-105 lg:scale-100 lg:object-center lg:blur-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-ivory/70 lg:hidden"
      />
      <div className="relative mx-auto flex min-h-[540px] max-w-[88rem] items-center px-4 py-12 sm:px-6 lg:min-h-[600px] lg:px-2 lg:py-16 xl:px-2">
        <div className="max-w-xl space-y-5 py-2 md:py-6">
          <motion.p
            className="flex items-center gap-3 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark"
            {...revealMotion(reduce, { y: 0, duration: 0.6 })}
          >
            <span className="h-px w-8 bg-gold" />
            Ayurveda, made for today
          </motion.p>
          <motion.h1
            className="font-serif text-4xl font-semibold leading-[1.08] text-charcoal md:text-[44px] lg:text-[58px]"
            {...revealMotion(reduce, { y: 36, delay: 0.08, duration: 0.8 })}
          >
            Ancient wisdom.
            <br />
            <span className="text-forest-light">Living wellness.</span>
          </motion.h1>
          <motion.p
            className="max-w-lg font-sans text-base leading-relaxed text-stone md:text-lg"
            {...revealMotion(reduce, { y: 24, delay: 0.18, duration: 0.75 })}
          >
            Time-honoured Ayurvedic knowledge, thoughtfully crafted into
            everyday wellness essentials.
          </motion.p>

          <motion.div
            className="flex flex-wrap gap-x-4 gap-y-2 font-sans text-xs text-stone sm:text-sm"
            {...revealMotion(reduce, { y: 0, delay: 0.45, duration: 0.6 })}
          >
            <span className="flex items-center gap-1.5"><Leaf size={15} className="text-gold-dark" /> 100% Ayurvedic</span>
            <span className="flex items-center gap-1.5"><Shield size={15} className="text-gold-dark" /> Quality assured</span>
            <span className="flex items-center gap-1.5"><Award size={15} className="text-gold-dark" /> Lab tested</span>
          </motion.div>

          <motion.div
            className="flex flex-wrap gap-3 pt-2"
            {...revealMotion(reduce, { y: 16, delay: 0.32, duration: 0.75 })}
          >
            <Link href="/products">
              <Button size="lg">Explore the collection</Button>
            </Link>
            <Link href="/ai-consultant">
              <Button variant="secondary" size="lg">Meet your Vaidya</Button>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
