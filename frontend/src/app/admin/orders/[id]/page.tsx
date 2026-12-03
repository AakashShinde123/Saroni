'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Package, Truck, CheckCircle, XCircle, Clock, User, MapPin } from 'lucide-react';

const statusOptions = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'PACKED', label: 'Packed' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'RETURNED', label: 'Returned' },
  { value: 'REFUNDED', label: 'Refunded' },
];

const inr = (n: number | string | null | undefined) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });

const fmtDate = (d: string | Date) =>
  new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

const statusTone: Record<string, string> = {
  PENDING: 'bg-champagne/20 text-bark',
  CONFIRMED: 'bg-zinc-100/40 text-zinc-800',
  PROCESSING: 'bg-zinc-100/40 text-zinc-800',
  PACKED: 'bg-zinc-200/40 text-zinc-800',
  SHIPPED: 'bg-lavender/40 text-charcoal',
  OUT_FOR_DELIVERY: 'bg-lavender/40 text-charcoal',
  DELIVERED: 'bg-zinc-900/10 text-zinc-800',
  CANCELLED: 'bg-destructive/10 text-destructive',
  RETURNED: 'bg-destructive/10 text-destructive',
  REFUNDED: 'bg-destructive/10 text-destructive',
};

interface AdminOrder {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  subtotal: number | string;
  tax: number | string;
  shippingCharge: number | string;
  discount: number | string;
  total: number | string;
  customerNote?: string | null;
  createdAt: string;
  user?: { name?: string; firstName?: string; lastName?: string; email?: string; phone?: string } | null;
  shippingAddress?: { street?: string; city?: string; state?: string; pincode?: string; phone?: string } | null;
  items?: Array<{ id: string; name: string; sku?: string; price: number | string; quantity: number; product?: { name?: string; images?: Array<{ url: string }> } }>;
  statusHistory?: Array<{ id: string; status: string; note?: string | null; createdAt: string }>;
}

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);
  const [statusError, setStatusError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/admin/orders/${params.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(res.status >= 500 ? 'The server is temporarily unavailable.' : data.message || 'Order not found');
      }
      setOrder(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load order');
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => { load(); }, [load]);

  const handleStatusUpdate = async (newStatus: string) => {
    if (!order) return;
    setSavingStatus(true);
    setStatusError('');
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/admin/orders/${order.id}/status`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Status update failed');
      }
      await load();
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Status update failed');
    } finally {
      setSavingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="w-10 h-10 rounded-full border-2 border-zinc-300 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="p-8 text-center">
        <XCircle className="w-10 h-10 text-destructive mx-auto mb-3" />
        <p className="font-serif text-lg text-charcoal mb-4">{error || 'Order not found'}</p>
        <Link href="/admin/orders" className="text-zinc-800 underline underline-offset-4 font-sans text-sm">← Back to Orders</Link>
      </div>
    );
  }

  const items = order.items || [];
  const history = order.statusHistory || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/orders" className="inline-flex items-center gap-1.5 font-sans text-sm text-stone hover:text-zinc-800 mb-2">
            <ArrowLeft className="w-4 h-4" /> Back to Orders
          </Link>
          <h1 className="font-serif text-2xl font-semibold text-charcoal">Order #{order.orderNumber}</h1>
          <p className="font-sans text-sm text-stone">Placed {fmtDate(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1.5 rounded-full font-sans text-sm font-medium ${statusTone[order.status] || 'bg-zinc-50 text-charcoal'}`}>
            {order.status.replace(/_/g, ' ')}
          </span>
          <select
            value={order.status}
            disabled={savingStatus}
            onChange={(e) => handleStatusUpdate(e.target.value)}
            className="px-3 py-2 rounded-lg font-sans text-sm font-medium border border-border bg-white text-charcoal cursor-pointer focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
          >
            {statusOptions.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>
      {statusError && <p className="font-sans text-sm text-destructive">{statusError}</p>}
      {savingStatus && <p className="font-sans text-sm text-stone">Updating status…</p>}

      {/* Payment summary strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Payment', value: order.paymentMethod || '—' },
          { label: 'Payment status', value: (order.paymentStatus || '—').replace(/_/g, ' ') },
          { label: 'Items', value: String(items.reduce((n, i) => n + (i.quantity || 0), 0)) },
          { label: 'Total', value: inr(order.total) },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white border border-border rounded-card p-4">
            <p className="font-sans text-xs uppercase tracking-wide text-stone mb-1">{label}</p>
            <p className="font-sans font-medium text-charcoal truncate">{value}</p>
          </div>
        ))}
      </div>

      {/* Customer + address */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white border border-border rounded-card p-5">
          <h2 className="flex items-center gap-2 font-sans font-medium text-charcoal mb-3"><User className="w-4 h-4 text-zinc-800" /> Customer</h2>
          <p className="font-sans text-charcoal">{order.user?.name || [order.user?.firstName, order.user?.lastName].filter(Boolean).join(' ') || '—'}</p>
          <p className="font-sans text-sm text-stone">{order.user?.email}</p>
          {order.user?.phone && <p className="font-sans text-sm text-stone">{order.user.phone}</p>}
        </div>
        <div className="bg-white border border-border rounded-card p-5">
          <h2 className="flex items-center gap-2 font-sans font-medium text-charcoal mb-3"><MapPin className="w-4 h-4 text-zinc-800" /> Shipping Address</h2>
          {order.shippingAddress ? (
            <p className="font-sans text-stone">
              {order.shippingAddress.street}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state}<br />
              {order.shippingAddress.pincode}
            </p>
          ) : (
            <p className="font-sans text-sm text-stone">No address recorded</p>
          )}
        </div>
      </div>

      {/* Items */}
      <div className="bg-white border border-border rounded-card p-5">
        <h2 className="flex items-center gap-2 font-sans font-medium text-charcoal mb-4"><Package className="w-4 h-4 text-zinc-800" /> Items</h2>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 p-3 bg-zinc-50 rounded-lg">
              <div className="w-12 h-12 bg-white border border-border rounded-lg overflow-hidden shrink-0">
                {item.product?.images?.[0]?.url ? (
                  <img src={item.product.images[0].url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><Package className="w-5 h-5 text-stone" /></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-sans font-medium text-charcoal truncate">{item.product?.name || item.name}</p>
                <p className="font-sans text-sm text-stone">Qty {item.quantity}{item.sku ? ` · ${item.sku}` : ''}</p>
              </div>
              <p className="font-sans font-medium text-charcoal">{inr(Number(item.price) * item.quantity)}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-border mt-4 pt-4 space-y-1.5 font-sans text-sm">
          <div className="flex justify-between text-stone"><span>Subtotal</span><span>{inr(order.subtotal)}</span></div>
          {Number(order.discount) > 0 && <div className="flex justify-between text-stone"><span>Discount</span><span>-{inr(order.discount)}</span></div>}
          {Number(order.tax) > 0 && <div className="flex justify-between text-stone"><span>Tax</span><span>{inr(order.tax)}</span></div>}
          <div className="flex justify-between text-stone"><span>Shipping</span><span>{Number(order.shippingCharge) === 0 ? 'Free' : inr(order.shippingCharge)}</span></div>
          <div className="flex justify-between font-medium text-charcoal pt-2 border-t border-border"><span>Total</span><span>{inr(order.total)}</span></div>
        </div>
      </div>

      {/* Status history */}
      <div className="bg-white border border-border rounded-card p-5">
        <h2 className="flex items-center gap-2 font-sans font-medium text-charcoal mb-4"><Clock className="w-4 h-4 text-zinc-800" /> Status History</h2>
        {history.length === 0 ? (
          <p className="font-sans text-sm text-stone">No history recorded</p>
        ) : (
          <ol className="space-y-3">
            {history.map((h) => (
              <li key={h.id} className="flex items-start gap-3">
                <span className="mt-1 w-2 h-2 rounded-full bg-zinc-200 shrink-0" />
                <div>
                  <p className="font-sans text-sm font-medium text-charcoal">{h.status.replace(/_/g, ' ')}</p>
                  <p className="font-sans text-xs text-stone">{fmtDate(h.createdAt)}{h.note ? ` · ${h.note}` : ''}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      {order.customerNote && (
        <div className="bg-zinc-50 border border-border rounded-card p-5">
          <h2 className="flex items-center gap-2 font-sans font-medium text-charcoal mb-2"><Truck className="w-4 h-4 text-zinc-800" /> Customer Note</h2>
          <p className="font-sans text-stone text-sm">{order.customerNote}</p>
        </div>
      )}
    </div>
  );
}
