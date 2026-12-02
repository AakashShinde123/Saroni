'use client';

import { useState } from 'react';
import { Phone, Mail, MapPin, Clock, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Divider } from '@/components/ui/Divider';

const contactDetails = [
  { icon: MapPin, label: 'Address', value: 'Saroni Wellness, Thane, Maharashtra, India' },
  { icon: Phone, label: 'Phone', value: '+91 98765 43210' },
  { icon: Mail, label: 'Email', value: 'admin@saroni.life' },
  { icon: Clock, label: 'Hours', value: 'Mon–Sat: 9 AM – 6 PM' },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/v1/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        setFormData({ name: '', email: '', message: '' });
      } else {
        setError(data.error || data.message || 'Failed to send message. Please try again.');
      }
    } catch {
      setError('Failed to send message. Please try again or email us directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory font-sans">

      {/* Page Header */}
      <section className="bg-forest py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gold text-xs uppercase tracking-[0.2em] font-sans mb-3">We&rsquo;re Here to Help</p>
          <h1 className="font-serif text-5xl text-ivory">Contact Us</h1>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-10">

            {/* Contact Details */}
            <div className="bg-white border border-border rounded-card p-8">
              <h2 className="font-serif text-2xl text-charcoal mb-2">Get in Touch</h2>
              <Divider variant="gold" className="mb-6 max-w-[60px]" />
              <div className="space-y-6">
                {contactDetails.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-4">
                    <div className="w-9 h-9 bg-forest/5 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon size={16} className="text-forest" />
                    </div>
                    <div>
                      <p className="text-xs font-sans font-medium text-stone uppercase tracking-wider mb-0.5">{label}</p>
                      <p className="text-charcoal font-sans">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Message Form */}
            <div className="bg-white border border-border rounded-card p-8">
              <h2 className="font-serif text-2xl text-charcoal mb-2">Send a Message</h2>
              <Divider variant="gold" className="mb-6 max-w-[60px]" />

              {success ? (
                <div className="text-center py-10">
                  <div className="w-14 h-14 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle size={28} className="text-success" />
                  </div>
                  <h3 className="font-serif text-xl text-charcoal mb-2">Message Sent!</h3>
                  <p className="text-stone text-sm mb-6">We&rsquo;ll get back to you as soon as possible.</p>
                  <Button variant="ghost" onClick={() => setSuccess(false)}>Send another message</Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {error && (
                    <div className="p-3 bg-destructive/5 border border-destructive/20 text-destructive rounded-lg text-sm font-sans">
                      {error}
                    </div>
                  )}
                  <Input
                    label="Your Name"
                    placeholder="Priya Sharma"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="priya@example.com"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                  <div className="w-full">
                    <label className="block text-sm font-sans font-medium text-charcoal mb-1.5">
                      Message <span className="text-destructive">*</span>
                    </label>
                    <textarea
                      placeholder="How can we help you?"
                      rows={4}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full border border-border rounded-lg px-4 py-3 font-sans text-base text-charcoal placeholder:text-muted bg-white focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent transition-shadow duration-200 resize-none"
                    />
                  </div>
                  <Button type="submit" disabled={loading} loading={loading} className="w-full">
                    {loading ? 'Sending…' : 'Send Message'}
                  </Button>
                </form>
              )}
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
