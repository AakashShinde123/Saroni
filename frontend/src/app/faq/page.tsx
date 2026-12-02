'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Divider } from '@/components/ui/Divider';

const faqs = [
  {
    q: 'Are your products 100% natural?',
    a: 'Yes — all Saroni products are formulated from 100% natural Ayurvedic ingredients. We use no synthetic additives, artificial colours, or harmful chemicals.',
  },
  {
    q: 'How long does shipping take?',
    a: 'Standard shipping takes 3–5 business days across India. Metro cities typically receive orders within 2–3 days. Express shipping is available for select pin codes.',
  },
  {
    q: 'What is your return policy?',
    a: 'We accept returns within 7 days of delivery for unopened products in their original packaging. Please contact our support team to initiate a return.',
  },
  {
    q: 'Are the products FDA approved?',
    a: 'Our products are manufactured in facilities that comply with all applicable regulatory guidelines and Good Manufacturing Practice (GMP) standards.',
  },
  {
    q: 'Can I consult a professional before purchasing?',
    a: 'Absolutely. You can use our AI Health Consultant for personalised Ayurvedic recommendations, or reach out to our support team who will connect you with a qualified vaidya.',
  },
  {
    q: 'Are Saroni products safe during pregnancy?',
    a: 'We recommend consulting your healthcare provider before using any supplement during pregnancy or while breastfeeding, as individual needs vary.',
  },
];

export default function FAQPage() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-ivory font-sans">

      {/* Header */}
      <section className="bg-forest py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gold text-xs uppercase tracking-[0.2em] font-sans mb-3">Help Centre</p>
          <h1 className="font-serif text-5xl text-ivory">Frequently Asked Questions</h1>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="space-y-3">
              {faqs.map((faq, i) => (
                <div
                  key={i}
                  className={`bg-white border rounded-card transition-all duration-200 ${
                    open === i ? 'border-gold/50 shadow-soft' : 'border-border'
                  }`}
                >
                  <button
                    onClick={() => setOpen(open === i ? null : i)}
                    className="w-full px-6 py-5 flex items-center justify-between text-left gap-4 cursor-pointer"
                    aria-expanded={open === i}
                  >
                    <span className="font-sans font-medium text-charcoal">{faq.q}</span>
                    <ChevronDown
                      className={`text-gold flex-shrink-0 transition-transform duration-300 ${open === i ? 'rotate-180' : ''}`}
                      size={18}
                    />
                  </button>
                  {open === i && (
                    <>
                      <Divider variant="gold" className="mx-6" />
                      <div className="px-6 py-5 text-stone text-sm leading-relaxed">{faq.a}</div>
                    </>
                  )}
                </div>
              ))}
            </div>

            <p className="text-center text-stone text-sm mt-10">
              Still have questions?{' '}
              <a href="/contact-us" className="text-forest hover:text-gold underline underline-offset-4 transition-colors">
                Contact our team
              </a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
