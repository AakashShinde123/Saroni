import { Divider } from '@/components/ui/Divider';

const sections = [
  {
    title: 'Acceptance of Terms',
    content:
      'By accessing or using Saroni — including browsing our website or placing an order — you agree to be bound by these Terms of Service. If you do not agree, please refrain from using our services.',
  },
  {
    title: 'Products & Health Disclaimer',
    content:
      'Saroni products are Ayurvedic wellness supplements. They are not intended to diagnose, treat, cure, or prevent any medical condition. Always consult a qualified healthcare professional before starting any new supplement regimen, especially if you are pregnant, nursing, or managing a medical condition.',
  },
  {
    title: 'Orders & Payments',
    content:
      'All orders are subject to product availability. We reserve the right to cancel or modify orders in exceptional circumstances. Payments are processed securely through Razorpay. Prices are inclusive of applicable taxes unless stated otherwise.',
  },
  {
    title: 'Shipping & Delivery',
    content:
      'Delivery timelines are estimates and may vary due to courier delays, remote locations, or circumstances beyond our control. Risk of loss passes to the customer upon handover to the courier.',
  },
  {
    title: 'Intellectual Property',
    content:
      'All content on this website — including text, imagery, logos, and product formulations — is the intellectual property of Saroni and may not be reproduced, distributed, or used commercially without prior written permission.',
  },
  {
    title: 'Limitation of Liability',
    content:
      'To the maximum extent permitted by law, Saroni shall not be liable for any indirect, incidental, or consequential damages arising from the use of our products or services.',
  },
  {
    title: 'Governing Law',
    content:
      'These terms are governed by the laws of the Republic of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in Thane, Maharashtra.',
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-ivory font-sans">

      {/* Header */}
      <section className="bg-forest py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gold text-xs uppercase tracking-[0.2em] font-sans mb-3">Legal</p>
          <h1 className="font-serif text-5xl text-ivory">Terms of Service</h1>
          <p className="text-ivory/50 font-sans text-sm mt-4">Last updated: December 2024</p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white border border-border rounded-card p-8 md:p-10">
              <p className="text-stone text-sm leading-relaxed mb-8">
                Please read these terms carefully before using Saroni. These Terms of Service constitute a legally binding agreement between you and Saroni Wellness, the entity operating Saroni.
              </p>

              <div className="space-y-8">
                {sections.map((section, i) => (
                  <div key={section.title}>
                    {i > 0 && <Divider variant="gold" className="mb-8" />}
                    <h2 className="font-serif text-xl text-charcoal mb-3">{section.title}</h2>
                    <p className="text-stone text-sm leading-relaxed">{section.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
