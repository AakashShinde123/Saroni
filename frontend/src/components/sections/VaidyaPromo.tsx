'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Stethoscope, ScanEye, User, FileText } from 'lucide-react';
import { revealMotion } from '@/components/motion/reveal';

const MotionLink = motion.create(Link);

const features = [
  { icon: Stethoscope, title: 'Health Consultation', desc: 'AI-powered Ayurvedic health advice', href: '/ai-consultant' },
  { icon: ScanEye, title: 'Skin Analysis', desc: 'Upload a photo for personalized insights', href: '/skin-diagnosis' },
  { icon: User, title: 'Face Reading', desc: 'Traditional facial wellness assessment', href: '/face-reading' },
  { icon: FileText, title: 'Report Insights', desc: 'Get Ayurvedic perspective on your reports', href: '/medical-reports' },
];

export function VaidyaPromo() {
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-forest-pale/50 py-16 md:py-20">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark">
            Personalized Ayurvedic guidance
          </p>
          <motion.h2
            className="font-serif font-semibold text-3xl md:text-4xl text-charcoal"
            {...revealMotion(reduce, { y: 0, x: 36, delay: 0, duration: 0.75 })}
          >
            Your Personal Vaidya
          </motion.h2>
          <motion.p
            className="font-sans text-base text-stone mt-3 max-w-md mx-auto"
            {...revealMotion(reduce, { y: 0, x: 36, delay: 0.08, duration: 0.75 })}
          >
            Thoughtful support for your wellness questions, whenever you need it.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {features.map((feature, index) => (
            <MotionLink
              key={feature.title}
              href={feature.href}
              className="block h-full group"
              {...revealMotion(reduce, { y: 0, x: 28, delay: 0.3 + index * 0.1, duration: 0.75 })}
            >
              <div className="h-full rounded-2xl border border-forest-pale bg-white p-6 text-center shadow-card transition-all duration-200 group-hover:-translate-y-1 group-hover:border-forest-muted group-hover:shadow-card-hover">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-gold/10 text-gold-dark">
                  <feature.icon size={23} />
                </div>
                <h3 className="mb-1.5 font-serif text-lg font-semibold text-charcoal">{feature.title}</h3>
                <p className="mb-4 font-sans text-sm leading-relaxed text-stone">{feature.desc}</p>
                <span className="inline-flex items-center gap-1 font-sans text-sm font-semibold text-gold-dark group-hover:underline">
                  Explore <ArrowUpRight size={15} />
                </span>
              </div>
            </MotionLink>
          ))}
        </div>
      </div>
    </section>
  );
}
