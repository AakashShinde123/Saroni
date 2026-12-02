'use client';

import { useState } from 'react';
import { Droplets, Scissors, Apple, Shield, Brain, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { twMerge } from 'tailwind-merge';

export type Concern = 'Skin' | 'Hair' | 'Digestion' | 'Immunity' | 'Stress' | 'General Wellness';

const CONCERNS: { label: Concern; icon: React.ElementType; accent: string; iconStyle: string }[] = [
  { label: 'Skin', icon: Droplets, accent: 'from-rose-100 to-orange-50', iconStyle: 'border-rose-200 bg-rose-100 text-rose-700' },
  { label: 'Hair', icon: Scissors, accent: 'from-amber-100 to-yellow-50', iconStyle: 'border-amber-200 bg-amber-100 text-amber-800' },
  { label: 'Digestion', icon: Apple, accent: 'from-emerald-100 to-teal-50', iconStyle: 'border-emerald-200 bg-emerald-100 text-emerald-800' },
  { label: 'Immunity', icon: Shield, accent: 'from-sky-100 to-blue-50', iconStyle: 'border-sky-200 bg-sky-100 text-sky-800' },
  { label: 'Stress', icon: Brain, accent: 'from-violet-100 to-fuchsia-50', iconStyle: 'border-violet-200 bg-violet-100 text-violet-700' },
  { label: 'General Wellness', icon: Sparkles, accent: 'from-gold-light/60 to-forest-pale', iconStyle: 'border-gold-light bg-gold-light/50 text-gold-dark' },
];

interface ConcernGridProps {
  onSelect: (concern: Concern) => void;
}

export function ConcernGrid({ onSelect }: ConcernGridProps) {
  const [selected, setSelected] = useState<Concern | null>(null);
  const reduce = useReducedMotion();

  const handleSelect = (concern: Concern) => {
    setSelected(concern);
    onSelect(concern);
  };

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4">
      {CONCERNS.map(({ label, icon: Icon, accent, iconStyle }, i) => {
        const isSelected = selected === label;
        return (
          <motion.button
            key={label}
            initial={reduce ? false : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reduce ? 0 : 0.32, delay: reduce ? 0 : i * 0.055, ease: 'easeOut' }}
            whileHover={reduce ? undefined : { y: -5 }}
            whileTap={reduce ? undefined : { scale: 0.97 }}
            onClick={() => handleSelect(label)}
            className={twMerge(
              'group relative flex min-h-[152px] flex-col items-start justify-between overflow-hidden rounded-2xl border p-5 text-left',
              `bg-gradient-to-br ${accent}`,
              'transition-all duration-200 cursor-pointer shadow-card',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2',
              isSelected
                ? 'border-forest ring-2 ring-forest/10 shadow-card-hover'
                : 'border-white/80 hover:-translate-y-1 hover:border-forest-muted hover:shadow-card-hover'
            )}
            aria-pressed={isSelected}
          >
            <div className="absolute right-[-18px] top-[-18px] h-20 w-20 rounded-full border border-white/60" aria-hidden="true" />
            <div className={twMerge(
              'relative flex h-12 w-12 items-center justify-center rounded-2xl border shadow-sm transition-transform duration-200 group-hover:scale-105',
              iconStyle
            )}>
              <Icon size={23} strokeWidth={1.9} />
            </div>
            <div className="relative mt-5 w-full">
              <span className="block font-sans text-sm font-semibold text-charcoal sm:text-base">
                {label}
              </span>
              <span className="mt-1 flex items-center gap-1.5 text-xs font-medium text-stone">
                Explore guidance
                <span className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">→</span>
              </span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
