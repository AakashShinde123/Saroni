'use client';

import { useState, useEffect, Suspense } from 'react';
import Cookies from 'js-cookie';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, RotateCcw, AlertCircle, CheckCircle, Package } from 'lucide-react';

interface OrderItem {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  price: number;
  product?: { images?: { url: string }[] };
}

const returnReasons = [
  { value: 'DEFECTIVE', label: 'Product is defective' },
  { value: 'WRONG_ITEM', label: 'Received wrong item' },
  { value: 'NOT_AS_DESCRIBED', label: 'Not as described' },
  { value: 'DAMAGED_IN_TRANSIT', label: 'Damaged during shipping' },
  { value: 'ALLERGIC_REACTION', label: 'Allergic reaction' },
  { value: 'EXPIRED_PRODUCT', label: 'Product expired' },
  { value: 'QUALITY_ISSUE', label: 'Quality issue' },
  { value: 'CHANGED_MIND', label: 'Changed my mind' },
  { value: 'OTHER', label: 'Other reason' },
];

const itemConditions = [
  { value: 'UNOPENED', label: 'Unopened / Sealed', refundPercent: '100%' },
  { value: 'OPENED_UNUSED', label: 'Opened but unused', refundPercent: '100%' },
  { value: 'OPENED_USED', label: 'Opened and used', refundPercent: '70%' },
  { value: 'DAMAGED', label: 'Damaged', refundPercent: '50%' },
];

function ReturnForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [eligible, setEligible] = useState(false);
  const [eligibilityReason, setEligibilityReason] = useState('');
  const [daysRemaining, setDaysRemaining] = useState(0);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [orderNumber, setOrderNumber] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Form state
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [refundMethod, setRefundMethod] = useState('ORIGINAL_PAYMENT');
  const [selectedItems, setSelectedItems] = useState<Record<string, { selected: boolean; quantity: number; condition: string }>>({});

  useEffect(() => {
    if (orderId) checkEligibility();
  }, [orderId]);

  const checkEligibility = async () => {
    try {
      const token = Cookies.get('accessToken');
      const res = await fetch(`/api/v1/returns/eligibility/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setEligible(data.eligible);
        setEligibilityReason(data.reason || '');
        setDaysRemaining(data.daysRemaining || 0);
        if (data.order) {
          setOrderItems(data.order.items || []);
          setOrderNumber(data.order.orderNumber || '');
          const initial: Record<string, { selected: boolean; quantity: number; condition: string }> = {};
          data.order.items.forEach((item: OrderItem) => {
            initial[item.id] = { selected: false, quantity: item.quantity, condition: 'UNOPENED' };
          });
          setSelectedItems(initial);
        }
      } else {
        setEligible(false);
        setEligibilityReason(data.error || 'Unable to check eligibility');
      }
    } catch {
      setEligibilityReason('Failed to check return eligibility');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const items = Object.entries(selectedItems)
      .filter(([, v]) => v.selected)
      .map(([orderItemId, v]) => ({
        orderItemId,
        quantity: v.quantity,
        condition: v.condition,
      }));

    if (!items.length) { setError('Please select at least one item to return'); return; }
    if (!reason) { setError('Please select a reason'); return; }

    setSubmitting(true);
    try {
      const token = Cookies.get('accessToken');
      const res = await fetch('/api/v1/returns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ orderId, reason, description, items, refundMethod }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
      } else {
        setError(data.error || 'Failed to create return request');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!orderId) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <AlertCircle size={64} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">No order selected</h2>
          <p className="text-gray-500 mt-2">Please go to your orders and select an order to return.</p>
          <Link href="/orders" className="mt-4 inline-block text-green-600 hover:underline">Go to Orders</Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Return Request Submitted</h2>
          <p className="text-gray-600 mb-6">
            We&apos;ve received your return request for order #{orderNumber}.
            Our team will review it within 24-48 hours.
          </p>
          <div className="space-x-4">
            <Link href="/returns" className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700">
              View My Returns
            </Link>
            <Link href="/orders" className="inline-block border border-gray-300 px-6 py-3 rounded-lg hover:bg-gray-50">
              Back to Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!eligible) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <AlertCircle size={64} className="mx-auto text-orange-400 mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">Return Not Eligible</h2>
          <p className="text-gray-500 mt-2">{eligibilityReason}</p>
          <Link href={`/support/new?orderId=${orderId}`} className="mt-4 inline-block text-green-600 hover:underline">
            Contact Support Instead
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <Link href="/orders" className="flex items-center text-gray-600 hover:text-green-600 mb-4">
          <ArrowLeft size={20} className="mr-2" />
          Back to Orders
        </Link>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center mb-4">
            <RotateCcw size={24} className="text-orange-600 mr-3" />
            <div>
              <h1 className="text-xl font-bold text-gray-800">Request Return</h1>
              <p className="text-sm text-gray-500">Order #{orderNumber} &middot; {daysRemaining} days remaining in return window</p>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Item Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Select items to return</label>
              <div className="space-y-3">
                {orderItems.map((item) => (
                  <div key={item.id} className="border rounded-lg p-4">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedItems[item.id]?.selected || false}
                        onChange={(e) => setSelectedItems(prev => ({
                          ...prev,
                          [item.id]: { ...prev[item.id], selected: e.target.checked },
                        }))}
                        className="mt-1 h-4 w-4 text-green-600 rounded"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                            <Package size={20} className="text-gray-400" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{item.name}</p>
                            <p className="text-sm text-gray-500">Qty: {item.quantity} &middot; ₹{Number(item.price).toLocaleString('en-IN')}</p>
                          </div>
                        </div>
                        {selectedItems[item.id]?.selected && (
                          <div className="mt-3 grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs text-gray-500">Return Quantity</label>
                              <select
                                value={selectedItems[item.id]?.quantity || 1}
                                onChange={(e) => setSelectedItems(prev => ({
                                  ...prev,
                                  [item.id]: { ...prev[item.id], quantity: parseInt(e.target.value) },
                                }))}
                                className="w-full mt-1 border rounded px-2 py-1 text-sm"
                              >
                                {Array.from({ length: item.quantity }, (_, i) => (
                                  <option key={i + 1} value={i + 1}>{i + 1}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">Item Condition</label>
                              <select
                                value={selectedItems[item.id]?.condition || 'UNOPENED'}
                                onChange={(e) => setSelectedItems(prev => ({
                                  ...prev,
                                  [item.id]: { ...prev[item.id], condition: e.target.value },
                                }))}
                                className="w-full mt-1 border rounded px-2 py-1 text-sm"
                              >
                                {itemConditions.map((c) => (
                                  <option key={c.value} value={c.value}>{c.label} ({c.refundPercent})</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        )}
                      </div>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Reason */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Reason for return</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                required
              >
                <option value="">Select a reason...</option>
                {returnReasons.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Additional details (optional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Please describe the issue in detail..."
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>

            {/* Refund Method */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Preferred refund method</label>
              <div className="space-y-2">
                {[
                  { value: 'ORIGINAL_PAYMENT', label: 'Refund to original payment method' },
                  { value: 'BANK_TRANSFER', label: 'Bank transfer' },
                ].map((method) => (
                  <label key={method.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="refundMethod"
                      value={method.value}
                      checked={refundMethod === method.value}
                      onChange={(e) => setRefundMethod(e.target.value)}
                      className="h-4 w-4 text-green-600"
                    />
                    <span className="text-sm text-gray-700">{method.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-orange-600 text-white py-3 rounded-lg hover:bg-orange-700 disabled:opacity-50 font-medium"
            >
              {submitting ? 'Submitting...' : 'Submit Return Request'}
            </button>
          </form>
        </div>

        <div className="bg-blue-50 rounded-lg p-4 text-sm text-blue-800">
          <p className="font-medium mb-1">Return Policy</p>
          <ul className="list-disc list-inside space-y-1 text-blue-700">
            <li>Returns accepted within 7 days of delivery</li>
            <li>Unopened items receive a full refund</li>
            <li>Opened/used items may incur a restocking fee</li>
            <li>Refunds are processed within 5-7 business days</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function NewReturnPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    }>
      <ReturnForm />
    </Suspense>
  );
}
