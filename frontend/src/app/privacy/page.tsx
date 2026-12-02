import { Divider } from '@/components/ui/Divider';

const sections = [
  {
    title: 'Information We Collect',
    content:
      'We collect information you provide directly to us — including your name, email address, phone number, shipping address, and payment details when you make a purchase. We may also collect information automatically, such as browsing behaviour and device identifiers, to improve your experience.',
  },
  {
    title: 'How We Use Your Information',
    content:
      'Your information is used to process and fulfil orders, send transactional and promotional communications, provide customer support, and continuously improve our services. We do not sell your personal data to third parties.',
  },
  {
    title: 'Data Security',
    content:
      'We implement industry-standard security measures — including AES-256 encryption for sensitive data — to protect your personal information from unauthorised access, disclosure, or misuse.',
  },
  {
    title: 'Third-Party Services',
    content:
      'We use trusted third-party partners for payment processing (Razorpay), communications (MSG91, WATI), authentication (Firebase), and cloud storage (Cloudinary). Each partner operates under its own privacy policy and data protection obligations.',
  },
  {
    title: 'Your Rights',
    content:
      'You have the right to access, correct, or request deletion of your personal data at any time. To exercise these rights, please contact us at admin@saroni.life.',
  },
  {
    title: 'Contact',
    content:
      'For any privacy concerns or data-related enquiries, please write to us at admin@saroni.life. Saroni Wellness is the data controller for information collected through Saroni.',
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-ivory font-sans">

      {/* Header */}
      <section className="bg-forest py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gold text-xs uppercase tracking-[0.2em] font-sans mb-3">Legal</p>
          <h1 className="font-serif text-5xl text-ivory">Privacy Policy</h1>
          <p className="text-ivory/50 font-sans text-sm mt-4">Last updated: December 2024</p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white border border-border rounded-card p-8 md:p-10">
              <p className="text-stone text-sm leading-relaxed mb-8">
                At Saroni, we are committed to protecting your privacy. This policy explains what information we collect, how we use it, and the choices you have.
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
