'use client';

import { useState, Suspense } from 'react';
import Cookies from 'js-cookie';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, MessageCircle, CheckCircle } from 'lucide-react';

const categories = [
  { value: 'ORDER_ISSUE', label: 'Order Issue' },
  { value: 'RETURN_REFUND', label: 'Return & Refund' },
  { value: 'PAYMENT_ISSUE', label: 'Payment Issue' },
  { value: 'PRODUCT_INQUIRY', label: 'Product Inquiry' },
  { value: 'SHIPPING', label: 'Shipping' },
  { value: 'ACCOUNT', label: 'Account' },
  { value: 'GENERAL', label: 'General' },
];

function TicketForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId') || '';
  const orderNumber = searchParams.get('orderNumber') || '';
  const defaultCategory = searchParams.get('category') || '';

  const [category, setCategory] = useState(defaultCategory);
  const [subject, setSubject] = useState(orderNumber ? `Issue with order #${orderNumber}` : '');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [ticketNumber, setTicketNumber] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!category || !subject || !message) {
      setError('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const token = Cookies.get('accessToken');
      const res = await fetch('/api/v1/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ category, subject, message, priority, orderId: orderId || undefined }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        setTicketNumber(data.ticket.ticketNumber);
      } else {
        setError(data.error || 'Failed to create ticket');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Ticket Created</h2>
          <p className="text-gray-600 mb-2">Your ticket #{ticketNumber} has been created.</p>
          <p className="text-gray-500 mb-6">Our support team will respond within 24 hours.</p>
          <div className="space-x-4">
            <Link href="/support" className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700">
              View My Tickets
            </Link>
            <Link href="/orders" className="inline-block border border-gray-300 px-6 py-3 rounded-lg hover:bg-gray-50">
              Back to Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <Link href="/support" className="flex items-center text-gray-600 hover:text-green-600 mb-4">
          <ArrowLeft size={20} className="mr-2" />
          Back to Support
        </Link>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center mb-6">
            <MessageCircle size={24} className="text-green-600 mr-3" />
            <h1 className="text-xl font-bold text-gray-800">Create Support Ticket</h1>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                required
              >
                <option value="">Select category...</option>
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subject *</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of your issue"
                className="w-full border rounded-lg px-3 py-2"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
              <div className="flex gap-3">
                {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((p) => (
                  <label key={p} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="priority"
                      value={p}
                      checked={priority === p}
                      onChange={(e) => setPriority(e.target.value)}
                      className="h-4 w-4 text-green-600"
                    />
                    <span className="text-sm text-gray-700">{p.charAt(0) + p.slice(1).toLowerCase()}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Message *</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                placeholder="Describe your issue in detail..."
                className="w-full border rounded-lg px-3 py-2"
                required
              />
            </div>

            {orderId && (
              <div className="bg-gray-50 rounded-lg px-4 py-3 text-sm text-gray-600">
                Linked to order: <strong>#{orderNumber || orderId}</strong>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium"
            >
              {submitting ? 'Creating...' : 'Submit Ticket'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function NewTicketPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    }>
      <TicketForm />
    </Suspense>
  );
}
