import { PackageCheck, Mail, RotateCcw, XCircle } from 'lucide-react';
import { Divider } from '@/components/ui/Divider';

const steps = [
  'Email us at admin@saroni.life with your order number and reason for return.',
  'Our team will review your request and provide return shipping instructions within 1–2 business days.',
  'Pack the product securely in its original packaging and ship it to the address provided.',
  'Once received and inspected, your refund will be initiated within 5–7 business days.',
];

const sections = [
  {
    icon: PackageCheck,
    title: 'Return Window',
    content:
      'We accept returns within 7 days of delivery for products that arrive unopened and in their original, sealed packaging.',
  },
  {
    icon: XCircle,
    title: 'Non-Returnable Items',
    content:
      'Opened or used products, items without original packaging, and products purchased during sale or clearance events cannot be returned.',
  },
  {
    icon: RotateCcw,
    title: 'Refund Timeline',
    content:
      'Refunds are processed to your original payment method within 5–7 business days of us receiving and inspecting the returned item.',
  },
];

export default function ReturnsPage() {
  return (
    <div className="min-h-screen bg-ivory font-sans">

      {/* Header */}
      <section className="bg-forest py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gold text-xs uppercase tracking-[0.2em] font-sans mb-3">Policy</p>
          <h1 className="font-serif text-5xl text-ivory">Returns &amp; Refunds</h1>
        </div>
      </section>

      {/* Policy Highlights */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto space-y-10">

            <div className="grid md:grid-cols-3 gap-6">
              {sections.map(({ icon: Icon, title, content }) => (
                <div key={title} className="bg-white border border-border rounded-card p-6 text-center hover:border-gold/40 hover:shadow-soft transition-all duration-300">
                  <div className="w-12 h-12 bg-forest/5 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon size={20} className="text-forest" />
                  </div>
                  <h2 className="font-serif text-lg text-charcoal mb-2">{title}</h2>
                  <p className="text-stone text-sm leading-relaxed">{content}</p>
                </div>
              ))}
            </div>

            <Divider variant="gold" />

            {/* How to Return */}
            <div className="bg-white border border-border rounded-card p-8 md:p-10">
              <div className="flex items-center gap-3 mb-6">
                <Mail size={20} className="text-gold" />
                <h2 className="font-serif text-2xl text-charcoal">How to Initiate a Return</h2>
              </div>
              <ol className="space-y-4">
                {steps.map((step, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="flex-shrink-0 w-7 h-7 bg-forest text-ivory font-sans text-xs font-semibold rounded-full flex items-center justify-center">
                      {i + 1}
                    </span>
                    <p className="text-stone text-sm leading-relaxed pt-0.5">{step}</p>
                  </li>
                ))}
              </ol>
            </div>

            <p className="text-center text-stone text-sm">
              Questions about your return?{' '}
              <a href="/contact-us" className="text-forest hover:text-gold underline underline-offset-4 transition-colors">
                Contact our support team.
              </a>
            </p>

          </div>
        </div>
      </section>
    </div>
  );
}
