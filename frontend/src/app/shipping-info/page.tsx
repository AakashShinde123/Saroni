import { Truck, Clock, Package, MapPin } from 'lucide-react';
import { Divider } from '@/components/ui/Divider';

const shippingDetails = [
  {
    icon: Truck,
    title: 'Free Shipping',
    content:
      'Enjoy complimentary shipping on all orders above ₹500. A flat ₹50 shipping charge applies to orders below ₹500.',
  },
  {
    icon: Clock,
    title: 'Delivery Time',
    content:
      'Standard delivery takes 3–5 business days across India. Metro cities typically receive orders within 2–3 business days.',
  },
  {
    icon: Package,
    title: 'Order Tracking',
    content:
      'A tracking number is shared via SMS and email as soon as your order is dispatched. You can also track your order from your account page.',
  },
  {
    icon: MapPin,
    title: 'Delivery Areas',
    content:
      'We deliver to all serviceable pin codes across India. Some remote or hilly areas may experience extended delivery timelines.',
  },
];

export default function ShippingPage() {
  return (
    <div className="min-h-screen bg-ivory font-sans">

      {/* Header */}
      <section className="bg-forest py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gold text-xs uppercase tracking-[0.2em] font-sans mb-3">Delivery</p>
          <h1 className="font-serif text-5xl text-ivory">Shipping Information</h1>
        </div>
      </section>

      {/* Details */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white border border-border rounded-card p-8 md:p-10 space-y-8">
              {shippingDetails.map(({ icon: Icon, title, content }, i) => (
                <div key={title}>
                  {i > 0 && <Divider variant="gold" className="mb-8" />}
                  <div className="flex gap-5">
                    <div className="w-11 h-11 bg-forest/5 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon size={20} className="text-forest" />
                    </div>
                    <div>
                      <h2 className="font-serif text-xl text-charcoal mb-2">{title}</h2>
                      <p className="text-stone text-sm leading-relaxed">{content}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 bg-gold/5 border border-gold/20 rounded-card p-6 text-center">
              <p className="text-charcoal font-sans text-sm">
                <strong className="text-charcoal">Need to track an existing order?</strong>{' '}
                <a href="/track-order" className="text-forest hover:text-gold underline underline-offset-4 transition-colors ml-1">
                  Track your order here.
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
