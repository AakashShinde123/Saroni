'use client';

import { motion, useReducedMotion } from 'motion/react';
import { Star } from 'lucide-react';
import { Reveal, revealMotion } from '@/components/motion/reveal';

const testimonials = [
  {
    name: 'Priya Sharma',
    location: 'Mumbai',
    rating: 5,
    quote: 'The Ashwagandha supplement has completely transformed my sleep quality. I feel more rested and energetic throughout the day.',
  },
  {
    name: 'Rajesh Kumar',
    location: 'Delhi',
    rating: 5,
    quote: 'The AI consultant recommended the perfect products for my digestion issues. It felt like talking to a real Vaidya.',
  },
  {
    name: 'Anita Desai',
    location: 'Bangalore',
    rating: 5,
    quote: 'Beautiful packaging, authentic ingredients, and fast delivery. Saroni has become my go-to for Ayurvedic wellness.',
  },
];

export function Testimonials() {
  const reduce = useReducedMotion();

  return (
    <section className="py-16 md:py-20 bg-ivory">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="font-serif font-semibold text-3xl md:text-4xl text-charcoal text-center mb-10">
            Trusted by Thousands
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, index) => (
            <motion.div
              key={t.name}
              className="bg-white border border-border rounded-xl p-6 relative"
              {...revealMotion(reduce, { y: 28, delay: index * 0.12, duration: 0.7 })}
            >
              <span className="absolute top-4 left-5 font-serif text-5xl text-gold/20 leading-none select-none">&ldquo;</span>

              <div className="flex items-center gap-1 mb-4 mt-2">
                {Array.from({ length: t.rating }, (_, j) => (
                  <Star key={j} size={14} className="fill-gold text-gold" />
                ))}
              </div>

              <p className="font-serif italic text-lg text-charcoal mb-6 leading-relaxed">
                {t.quote}
              </p>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-forest/10 flex items-center justify-center">
                  <span className="font-sans font-semibold text-sm text-forest">
                    {t.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <p className="font-sans font-semibold text-sm text-charcoal">{t.name}</p>
                  <p className="font-sans text-xs text-stone">{t.location}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
