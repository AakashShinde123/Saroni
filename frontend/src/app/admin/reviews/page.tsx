'use client';

/**
 * ADMIN — REVIEW MODERATION (master re-audit gap #1).
 * Reviews default to isApproved=false; nothing on the storefront shows an
 * unapproved review. This page is the only place reviews become visible.
 */

import { useCallback, useEffect, useState } from 'react';

interface Review {
  id: string;
  rating: number;
  title?: string | null;
  content?: string | null;
  isApproved: boolean;
  isVerified: boolean;
  createdAt: string;
  product: { name: string; slug: string };
  user: { firstName?: string | null; lastName?: string | null; email?: string | null };
}

const FILTERS = [
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'all', label: 'All' },
] as const;

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async (f: string) => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/admin/reviews?status=${f}&limit=50`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setReviews(data.reviews ?? []);
      else setError(data.message || 'Failed to load reviews');
    } catch {
      setError('Cannot reach the API server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(filter); }, [filter, load]);

  const act = async (id: string, action: 'approve' | 'reject' | 'delete') => {
    setMessage('');
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/admin/reviews/${id}${action === 'delete' ? '' : `/${action}`}`, {
        method: action === 'delete' ? 'DELETE' : 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setMessage(action === 'approve' ? 'Review approved — now visible on the storefront.'
          : action === 'reject' ? 'Review hidden from the storefront.'
          : 'Review deleted.');
        load(filter);
      } else {
        setError(data.message || `${action} failed`);
      }
    } catch {
      setError('Cannot reach the API server.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl text-charcoal">Review Moderation</h1>
          <p className="text-sm text-stone">Approve customer reviews to publish them on product pages.</p>
        </div>
        <div className="flex gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${filter === f.id ? 'bg-zinc-900 text-zinc-100' : 'border border-border text-charcoal hover:bg-charcoal/5'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {message && <div className="rounded-lg border border-zinc-300/30 bg-zinc-900/5 px-4 py-2.5 text-sm text-zinc-800">{message}</div>}
      {error && <div className="rounded-lg border border-terracotta/40 bg-rose/30 px-4 py-2.5 text-sm text-terracotta">{error}</div>}

      {loading ? (
        <div className="grid gap-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)}</div>
      ) : reviews.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-white p-10 text-center text-sm text-stone">
          No {filter !== 'all' ? filter : ''} reviews. Customer reviews submitted on product pages will appear here for moderation.
        </div>
      ) : (
        <div className="grid gap-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-border bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-sm font-semibold text-charcoal">
                    {'★'.repeat(r.rating)}{'☆'.repeat(Math.max(0, 5 - r.rating))}
                    <span className="text-stone">· {r.product.name}</span>
                    {r.isVerified && <span className="rounded-full bg-zinc-900/10 px-2 py-0.5 text-[0.65rem] font-bold text-zinc-800">VERIFIED</span>}
                    <span className={`rounded-full px-2 py-0.5 text-[0.65rem] font-bold ${r.isApproved ? 'bg-zinc-900/10 text-zinc-800' : 'bg-champagne/20 text-bark'}`}>
                      {r.isApproved ? 'APPROVED' : 'PENDING'}
                    </span>
                  </p>
                  {r.title && <p className="mt-1 font-serif text-base text-zinc-800">{r.title}</p>}
                  {r.content && <p className="mt-1 text-sm leading-relaxed text-charcoal/80">{r.content}</p>}
                  <p className="mt-2 text-xs text-stone">
                    {r.user?.firstName || r.user?.email || 'Customer'} · {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {!r.isApproved ? (
                    <button onClick={() => act(r.id, 'approve')} className="rounded-full bg-zinc-900 px-4 py-1.5 text-xs font-semibold text-zinc-100 transition hover:bg-indigo-600">Approve</button>
                  ) : (
                    <button onClick={() => act(r.id, 'reject')} className="rounded-full border border-border px-4 py-1.5 text-xs font-medium text-charcoal transition hover:bg-charcoal/5">Unpublish</button>
                  )}
                  <button onClick={() => act(r.id, 'delete')} className="rounded-full border border-terracotta/40 px-4 py-1.5 text-xs font-medium text-terracotta transition hover:bg-rose/30">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
