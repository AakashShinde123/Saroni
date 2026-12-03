'use client';

import { useState, useEffect } from 'react';
import { MessageCircle, Search } from 'lucide-react';
import { Badge } from '@/components/ui';

interface Ticket {
  id: string;
  ticketNumber: string;
  category: string;
  subject: string;
  priority: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  user: { firstName: string; lastName: string; email: string; phone: string };
  messages: { message: string }[];
}

const statusConfig: Record<string, { variant: 'default' | 'gold' | 'destructive' | 'forest' | 'muted'; label: string }> = {
  OPEN: { variant: 'default', label: 'Open' },
  IN_PROGRESS: { variant: 'gold', label: 'In Progress' },
  WAITING_CUSTOMER: { variant: 'gold', label: 'Waiting Customer' },
  WAITING_ADMIN: { variant: 'destructive', label: 'Needs Reply' },
  RESOLVED: { variant: 'forest', label: 'Resolved' },
  CLOSED: { variant: 'muted', label: 'Closed' },
};

const priorityConfig: Record<string, string> = {
  LOW: 'text-stone',
  MEDIUM: 'text-zinc-800',
  HIGH: 'text-indigo-700',
  URGENT: 'text-destructive font-bold',
};

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchTickets();
  }, [page, statusFilter, categoryFilter]);

  const fetchTickets = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (statusFilter) params.set('status', statusFilter);
      if (categoryFilter) params.set('category', categoryFilter);
      if (search) params.set('search', search);

      const res = await fetch(`/api/v1/support/admin/tickets?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setTickets(data.tickets);
        setTotalPages(data.pagination.pages);
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchTickets();
  };

  const handleAction = async (id: string, action: string) => {
    try {
      const token = localStorage.getItem('adminToken');
      let body = {};
      if (action === 'reply') {
        const message = prompt('Reply message:');
        if (!message) return;
        body = { message };
      }

      const res = await fetch(`/api/v1/support/admin/tickets/${id}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) fetchTickets();
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl font-bold text-charcoal flex items-center gap-2">
          <MessageCircle className="w-6 h-6" />
          Support Tickets
        </h1>
        <p className="font-sans text-stone mt-1">Manage customer support requests</p>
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
                placeholder="Search tickets..."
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
          <select
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
            className="border border-border rounded-lg px-3 py-2 font-sans text-charcoal bg-white focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Categories</option>
            <option value="ORDER_ISSUE">Order Issue</option>
            <option value="RETURN_REFUND">Return & Refund</option>
            <option value="PAYMENT_ISSUE">Payment</option>
            <option value="PRODUCT_INQUIRY">Product Inquiry</option>
            <option value="SHIPPING">Shipping</option>
            <option value="ACCOUNT">Account</option>
            <option value="GENERAL">General</option>
          </select>
        </div>
      </div>

      {/* Tickets Table */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-zinc-300"></div>
        </div>
      ) : tickets.length === 0 ? (
        <div className="bg-white border border-border rounded-card p-12 text-center">
          <MessageCircle className="w-12 h-12 mx-auto text-muted mb-4" />
          <p className="font-sans text-stone">No tickets found</p>
        </div>
      ) : (
        <div className="bg-white border border-border rounded-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-zinc-50 border-b border-border">
                <tr>
                  <th className="text-left px-4 py-3 font-sans text-xs font-semibold text-stone uppercase">Ticket</th>
                  <th className="text-left px-4 py-3 font-sans text-xs font-semibold text-stone uppercase">Customer</th>
                  <th className="text-left px-4 py-3 font-sans text-xs font-semibold text-stone uppercase">Category</th>
                  <th className="text-left px-4 py-3 font-sans text-xs font-semibold text-stone uppercase">Priority</th>
                  <th className="text-left px-4 py-3 font-sans text-xs font-semibold text-stone uppercase">Status</th>
                  <th className="text-left px-4 py-3 font-sans text-xs font-semibold text-stone uppercase">Updated</th>
                  <th className="text-left px-4 py-3 font-sans text-xs font-semibold text-stone uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tickets.map((ticket) => {
                  const config = statusConfig[ticket.status] || statusConfig.OPEN;
                  return (
                    <tr key={ticket.id} className="hover:bg-zinc-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-sans font-medium text-charcoal text-sm">{ticket.subject}</p>
                        <p className="font-sans text-xs text-stone">#{ticket.ticketNumber}</p>
                      </td>
                      <td className="px-4 py-3 font-sans text-sm">
                        <p className="text-charcoal">{ticket.user.firstName} {ticket.user.lastName}</p>
                        <p className="text-stone text-xs">{ticket.user.email}</p>
                      </td>
                      <td className="px-4 py-3 font-sans text-sm text-stone">
                        {ticket.category.replace(/_/g, ' ')}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`font-sans text-xs font-medium ${priorityConfig[ticket.priority] || 'text-stone'}`}>
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={config.variant}>{config.label}</Badge>
                      </td>
                      <td className="px-4 py-3 font-sans text-sm text-stone">
                        {new Date(ticket.updatedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleAction(ticket.id, 'reply')}
                            className="font-sans text-xs bg-zinc-900/10 text-zinc-800 px-2 py-1 rounded-lg hover:bg-zinc-900/20 transition-colors"
                          >
                            Reply
                          </button>
                          {!['RESOLVED', 'CLOSED'].includes(ticket.status) && (
                            <button
                              onClick={() => handleAction(ticket.id, 'resolve')}
                              className="font-sans text-xs bg-zinc-900/10 text-zinc-800 px-2 py-1 rounded-lg hover:bg-zinc-900/20 transition-colors"
                            >
                              Resolve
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
