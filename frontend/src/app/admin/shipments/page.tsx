'use client';

import { useState, useEffect, useCallback } from 'react';
import { Truck, Package, MapPin, RefreshCw } from 'lucide-react';

const statusTone: Record<string, string> = {
  CREATED: 'bg-champagne/20 text-bark',
  PICKUP_SCHEDULED: 'bg-zinc-100/40 text-zinc-800',
  IN_TRANSIT: 'bg-lavender/40 text-charcoal',
  OUT_FOR_DELIVERY: 'bg-lavender/40 text-charcoal',
  DELIVERED: 'bg-zinc-900/10 text-zinc-800',
  CANCELLED: 'bg-destructive/10 text-destructive',
  RTO_INITIATED: 'bg-destructive/10 text-destructive',
  NDR: 'bg-destructive/10 text-destructive',
};

const fmtDate = (d: string | Date) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

interface EligibleOrder {
  id: string;
  orderNumber: string;
  status: string;
  total: number | string;
  createdAt: string;
  user?: { firstName?: string; email?: string } | null;
  shippingAddress?: { fullName?: string; addressLine1?: string; city?: string; state?: string; postalCode?: string } | null;
}

interface Shipment {
  id: string;
  status: string;
  courierName?: string | null;
  awbCode?: string | null;
  courierTrackingUrl?: string | null;
  labelUrl?: string | null;
  createdAt: string;
  order?: { orderNumber: string; status: string; total?: number | string } | null;
}

export default function AdminShipmentsPage() {
  const [eligible, setEligible] = useState<EligibleOrder[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const [o, s] = await Promise.all([
        fetch('/api/v1/shipping/eligible-orders', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/v1/shipping/shipments', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (!o.ok || !s.ok) throw new Error(o.status === 503 || s.status === 503 ? 'Shiprocket is not configured (set SHIPROCKET_EMAIL/SHIPROCKET_PASSWORD in backend .env)' : 'Failed to load shipping data');
      setEligible((await o.json()).orders || []);
      setShipments((await s.json()).shipments || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const createShipment = async (orderId: string) => {
    setBusyId(orderId);
    setNotice('');
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/shipping/orders/${orderId}/shipment`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Shipment creation failed');
      setNotice(data.message || (data.awbAssigned ? 'Shipment created with AWB' : 'Shipment created (AWB pending)'));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Shipment creation failed');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-24"><div className="w-10 h-10 rounded-full border-2 border-zinc-300 border-t-transparent animate-spin" /></div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-charcoal">Shipments</h1>
          <p className="font-sans text-sm text-stone">Shiprocket fulfillment — create shipments, assign AWB, track delivery</p>
        </div>
        <button onClick={load} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 font-sans text-sm text-charcoal hover:bg-zinc-50">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {notice && <div className="rounded-lg bg-zinc-100/30 border border-indigo-300/30 px-4 py-3 font-sans text-sm text-zinc-800">{notice}</div>}
      {error && <div className="rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3 font-sans text-sm text-destructive">{error}</div>}

      {/* Eligible orders */}
      <section className="bg-white border border-border rounded-card p-5">
        <h2 className="flex items-center gap-2 font-sans font-medium text-charcoal mb-4"><Package className="w-4 h-4 text-zinc-800" /> Eligible orders ({eligible.length})</h2>
        {eligible.length === 0 ? (
          <p className="font-sans text-sm text-stone">No unshipped confirmed orders right now.</p>
        ) : (
          <div className="space-y-3">
            {eligible.map((o) => (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-zinc-50 p-4">
                <div>
                  <p className="font-sans font-medium text-charcoal">{o.orderNumber}</p>
                  <p className="font-sans text-sm text-stone">
                    {o.shippingAddress?.fullName} · {o.shippingAddress?.city}, {o.shippingAddress?.state} {o.shippingAddress?.postalCode}
                  </p>
                  <p className="font-sans text-xs text-stone">{fmtDate(o.createdAt)} · ₹{Number(o.total).toLocaleString('en-IN')}</p>
                </div>
                <button
                  onClick={() => createShipment(o.id)}
                  disabled={busyId === o.id}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 font-sans text-sm font-medium text-zinc-100 hover:bg-indigo-600 disabled:opacity-60"
                >
                  <Truck className="w-4 h-4" /> {busyId === o.id ? 'Creating…' : 'Create shipment'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Existing shipments */}
      <section className="bg-white border border-border rounded-card p-5">
        <h2 className="flex items-center gap-2 font-sans font-medium text-charcoal mb-4"><MapPin className="w-4 h-4 text-zinc-800" /> All shipments ({shipments.length})</h2>
        {shipments.length === 0 ? (
          <p className="font-sans text-sm text-stone">No shipments yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full font-sans text-sm">
              <thead>
                <tr className="border-b border-border text-left text-stone">
                  <th className="py-2 pr-4">Order</th><th className="py-2 pr-4">Courier</th><th className="py-2 pr-4">AWB</th><th className="py-2 pr-4">Status</th><th className="py-2 pr-4">Created</th><th className="py-2">Label</th>
                </tr>
              </thead>
              <tbody>
                {shipments.map((s) => (
                  <tr key={s.id} className="border-b border-border/60">
                    <td className="py-2.5 pr-4 font-medium text-charcoal">{s.order?.orderNumber}</td>
                    <td className="py-2.5 pr-4 text-stone">{s.courierName || '—'}</td>
                    <td className="py-2.5 pr-4 text-charcoal">{s.awbCode || 'pending'}</td>
                    <td className="py-2.5 pr-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusTone[s.status] || 'bg-zinc-50 text-charcoal'}`}>{s.status.replace(/_/g, ' ')}</span></td>
                    <td className="py-2.5 pr-4 text-stone">{fmtDate(s.createdAt)}</td>
                    <td className="py-2.5">
                      {s.labelUrl ? <a href={s.labelUrl} target="_blank" rel="noreferrer" className="text-zinc-800 underline underline-offset-4">open</a> : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
