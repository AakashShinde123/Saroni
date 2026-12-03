'use client';

import { useState, useEffect } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { Badge, Button } from '@/components/ui';

interface ReturnRequest {
  id: string;
  returnNumber: string;
  status: string;
  reason: string;
  refundAmount: number;
  refundStatus: string;
  createdAt: string;
  user: { firstName: string; lastName: string; email: string; phone: string };
  order: { orderNumber: string; total: number };
  items: { name: string; quantity: number }[];
}

const statusConfig: Record<string, { variant: 'gold' | 'default' | 'destructive' | 'forest' | 'muted'; label: string }> = {
  PENDING: { variant: 'gold', label: 'Pending' },
  APPROVED: { variant: 'default', label: 'Approved' },
  REJECTED: { variant: 'destructive', label: 'Rejected' },
  PICKUP_SCHEDULED: { variant: 'default', label: 'Pickup Scheduled' },
  PICKED_UP: { variant: 'default', label: 'Picked Up' },
  RECEIVED: { variant: 'default', label: 'Received' },
  INSPECTED: { variant: 'default', label: 'Inspected' },
  COMPLETED: { variant: 'forest', label: 'Completed' },
  CANCELLED: { variant: 'muted', label: 'Cancelled' },
};

export default function AdminReturnsPage() {
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchReturns();
  }, [page, statusFilter]);

  const fetchReturns = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (statusFilter) params.set('status', statusFilter);
      if (search) params.set('search', search);

      const res = await fetch(`/api/v1/returns/admin/all?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setReturns(data.returns);
        setTotalPages(data.pagination.pages);
      }
    } catch (error) {
      console.error('Error fetching returns:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchReturns();
  };

  const handleAction = async (id: string, action: string, body = {}) => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/returns/admin/${id}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) fetchReturns();
      else alert(data.error || 'Action failed');
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-charcoal flex items-center gap-2">
            <RotateCcw className="w-6 h-6" />
            Returns Management
          </h1>
          <p className="font-sans text-stone mt-1">Manage return requests and refunds</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-border rounded-card p-4">
        <div className="flex flex-wrap gap-3">
          <form onSubmit={handleSearch} className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search return or order number..."
                className="w-full pl-10 pr-4 py-2.5 border border-border rounded-lg font-sans text-charcoal placeholder:text-muted focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </form>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="border border-border rounded-lg px-3 py-2 font-sans text-charcoal bg-white focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Statuses</option>
            {Object.entries(statusConfig).map(([key, val]) => (
              <option key={key} value={key}>{val.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Returns Table */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-zinc-300"></div>
        </div>
      ) : returns.length === 0 ? (
        <div className="bg-white border border-border rounded-card p-12 text-center">
          <RotateCcw className="w-12 h-12 mx-auto text-muted mb-4" />
          <p className="font-sans text-stone">No return requests found</p>
        </div>
      ) : (
        <div className="bg-white border border-border rounded-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-zinc-50 border-b border-border">
                <tr>
                  <th className="text-left px-4 py-3 font-sans text-xs font-semibold text-stone uppercase">Return #</th>
                  <th className="text-left px-4 py-3 font-sans text-xs font-semibold text-stone uppercase">Customer</th>
                  <th className="text-left px-4 py-3 font-sans text-xs font-semibold text-stone uppercase">Order #</th>
                  <th className="text-left px-4 py-3 font-sans text-xs font-semibold text-stone uppercase">Reason</th>
                  <th className="text-left px-4 py-3 font-sans text-xs font-semibold text-stone uppercase">Refund</th>
                  <th className="text-left px-4 py-3 font-sans text-xs font-semibold text-stone uppercase">Status</th>
                  <th className="text-left px-4 py-3 font-sans text-xs font-semibold text-stone uppercase">Date</th>
                  <th className="text-left px-4 py-3 font-sans text-xs font-semibold text-stone uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {returns.map((ret) => {
                  const config = statusConfig[ret.status] || statusConfig.PENDING;
                  return (
                    <tr key={ret.id} className="hover:bg-zinc-50/50 transition-colors">
                      <td className="px-4 py-3 font-sans font-medium text-charcoal text-sm">{ret.returnNumber}</td>
                      <td className="px-4 py-3 font-sans text-sm">
                        <p className="text-charcoal">{ret.user.firstName} {ret.user.lastName}</p>
                        <p className="text-stone text-xs">{ret.user.email}</p>
                      </td>
                      <td className="px-4 py-3 font-sans text-sm text-charcoal">{ret.order.orderNumber}</td>
                      <td className="px-4 py-3 font-sans text-sm text-stone">{ret.reason.replace(/_/g, ' ')}</td>
                      <td className="px-4 py-3 font-sans text-sm font-medium text-charcoal">₹{Number(ret.refundAmount).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3">
                        <Badge variant={config.variant}>{config.label}</Badge>
                      </td>
                      <td className="px-4 py-3 font-sans text-sm text-stone">
                        {new Date(ret.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          {ret.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => handleAction(ret.id, 'approve')}
                                className="font-sans text-xs bg-zinc-900/10 text-zinc-800 px-2 py-1 rounded-lg hover:bg-zinc-900/20 transition-colors"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => {
                                  const reason = prompt('Rejection reason:');
                                  if (reason) handleAction(ret.id, 'reject', { reason });
                                }}
                                className="font-sans text-xs bg-destructive/10 text-destructive px-2 py-1 rounded-lg hover:bg-destructive/20 transition-colors"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {['APPROVED', 'RECEIVED', 'INSPECTED'].includes(ret.status) && (
                            <button
                              onClick={() => handleAction(ret.id, 'complete')}
                              className="font-sans text-xs bg-zinc-900/10 text-zinc-800 px-2 py-1 rounded-lg hover:bg-zinc-900/20 transition-colors"
                            >
                              Complete & Refund
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-border">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="font-sans text-sm text-stone hover:text-charcoal disabled:opacity-50 transition-colors"
              >
                Previous
              </button>
              <span className="font-sans text-sm text-stone">Page {page} of {totalPages}</span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="font-sans text-sm text-stone hover:text-charcoal disabled:opacity-50 transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
