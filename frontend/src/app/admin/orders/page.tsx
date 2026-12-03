'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  ShoppingCart, Search, ChevronLeft, ChevronRight, Eye,
  Truck, Package, CheckCircle, XCircle, Clock, X, Calendar
} from 'lucide-react';
import { Badge } from '@/components/ui';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  subtotal: number;
  tax: number;
  shipping: number;
  createdAt: string;
  user: { name: string; email: string; phone?: string };
  items: {
    id: string;
    quantity: number;
    price: number;
    product: { name: string; images?: { url: string }[] };
  }[];
  shippingAddress?: {
    street: string;
    city: string;
    state: string;
    pincode: string;
  };
  statusHistory?: {
    status: string;
    note: string;
    createdAt: string;
    changedBy: string;
  }[];
}

const statusOptions = [
  { value: 'PENDING', label: 'Pending', icon: Clock },
  { value: 'CONFIRMED', label: 'Confirmed', icon: CheckCircle },
  { value: 'PROCESSING', label: 'Processing', icon: Package },
  { value: 'SHIPPED', label: 'Shipped', icon: Truck },
  { value: 'DELIVERED', label: 'Delivered', icon: CheckCircle },
  { value: 'CANCELLED', label: 'Cancelled', icon: XCircle },
  { value: 'REFUNDED', label: 'Refunded', icon: XCircle },
];

const getStatusBadgeVariant = (status: string): 'gold' | 'forest' | 'destructive' | 'muted' | 'default' => {
  switch (status) {
    case 'DELIVERED': return 'forest';
    case 'PENDING': return 'gold';
    case 'CANCELLED': case 'REFUNDED': return 'destructive';
    case 'SHIPPED': case 'PROCESSING': case 'CONFIRMED': return 'default';
    default: return 'muted';
  }
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        ...(search && { search }),
        ...(statusFilter && { status: statusFilter }),
        ...(dateRange.start && { startDate: dateRange.start }),
        ...(dateRange.end && { endDate: dateRange.end }),
      });

      const res = await fetch(`/api/v1/admin/orders?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (data.success) {
        setOrders(data.orders);
        setTotalPages(data.pagination.pages);
      }
    } catch (error) {
      console.error('Fetch orders error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter, dateRange]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusUpdate = async (orderId: string, newStatus: string, note?: string) => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus, note: note || `Status updated to ${newStatus}` }),
      });

      if (res.ok) {
        fetchOrders();
        if (selectedOrder?.id === orderId) {
          const data = await res.json();
          setSelectedOrder(data.order);
        }
      }
    } catch (error) {
      console.error('Status update error:', error);
    }
  };

  const fetchOrderDetails = async (orderId: string) => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/admin/orders/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setSelectedOrder(data.order);
      }
    } catch (error) {
      console.error('Fetch order details error:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl font-bold text-charcoal">Orders</h1>
        <p className="font-sans text-stone mt-1">Manage and track customer orders</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED'].map(status => {
          const statusInfo = statusOptions.find(s => s.value === status)!;
          const count = orders.filter(o => o.status === status).length;
          return (
            <button
              key={status}
              onClick={() => setStatusFilter(statusFilter === status ? '' : status)}
              className={`p-4 rounded-card border transition-all text-left ${
                statusFilter === status
                  ? 'border-zinc-300 bg-zinc-900/5'
                  : 'border-border bg-white hover:border-zinc-300/30'
              }`}
            >
              <statusInfo.icon className={`w-6 h-6 mb-2 ${statusFilter === status ? 'text-zinc-800' : 'text-stone'}`} />
              <p className="font-serif text-2xl font-bold text-charcoal">{count}</p>
              <p className="font-sans text-sm text-stone">{statusInfo.label}</p>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="bg-white border border-border rounded-card p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone" />
            <input
              type="text"
              placeholder="Search by order number, customer name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal placeholder:text-muted"
            />
          </div>

          <div className="flex items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 font-sans text-charcoal bg-white"
            >
              <option value="">All Status</option>
              {statusOptions.map(status => (
                <option key={status.value} value={status.value}>{status.label}</option>
              ))}
            </select>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 border rounded-lg font-sans text-sm transition-colors ${
                showFilters ? 'border-zinc-300 bg-zinc-900/5 text-zinc-800' : 'border-border text-stone hover:bg-zinc-50'
              }`}
            >
              <Calendar className="w-5 h-5" />
              Date Range
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-border flex flex-wrap gap-4">
            <div>
              <label className="font-sans text-sm text-stone block mb-1">From</label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="px-4 py-2 border border-border rounded-lg font-sans text-charcoal"
              />
            </div>
            <div>
              <label className="font-sans text-sm text-stone block mb-1">To</label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="px-4 py-2 border border-border rounded-lg font-sans text-charcoal"
              />
            </div>
          </div>
        )}
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-border rounded-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-50 border-b border-border">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-sans font-semibold text-stone">Order</th>
                <th className="px-4 py-3 text-left text-sm font-sans font-semibold text-stone">Customer</th>
                <th className="px-4 py-3 text-left text-sm font-sans font-semibold text-stone">Items</th>
                <th className="px-4 py-3 text-left text-sm font-sans font-semibold text-stone">Total</th>
                <th className="px-4 py-3 text-left text-sm font-sans font-semibold text-stone">Status</th>
                <th className="px-4 py-3 text-left text-sm font-sans font-semibold text-stone">Date</th>
                <th className="px-4 py-3 text-right text-sm font-sans font-semibold text-stone">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="px-4 py-4">
                      <div className="h-12 bg-zinc-50 rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-4 text-muted" />
                    <p className="font-sans font-medium text-charcoal">No orders found</p>
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-sans font-medium text-charcoal">#{order.orderNumber}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-sans font-medium text-charcoal">{order.user?.name || '—'}</p>
                      <p className="font-sans text-sm text-stone">{order.user?.email}</p>
                    </td>
                    <td className="px-4 py-3 font-sans text-sm text-stone">
                      {order.items?.length || 0} item(s)
                    </td>
                    <td className="px-4 py-3 font-sans font-medium text-charcoal">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                        className="px-3 py-1 rounded-lg font-sans text-sm font-medium border border-border bg-white text-charcoal cursor-pointer focus:ring-2 focus:ring-indigo-500"
                      >
                        {statusOptions.map(status => (
                          <option key={status.value} value={status.value}>{status.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 font-sans text-sm text-stone">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => fetchOrderDetails(order.id)}
                        className="p-2 text-stone hover:text-zinc-800 hover:bg-zinc-900/5 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-4 py-4 border-t border-border flex items-center justify-between">
            <p className="font-sans text-sm text-stone">Page {page} of {totalPages}</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="p-2 border border-border rounded-lg disabled:opacity-50 hover:bg-zinc-50 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="p-2 border border-border rounded-lg disabled:opacity-50 hover:bg-zinc-50 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-border rounded-card w-full max-w-3xl max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div>
                <h2 className="font-serif font-semibold text-charcoal">Order #{selectedOrder.orderNumber}</h2>
                <p className="font-sans text-sm text-stone">{formatDate(selectedOrder.createdAt)}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-zinc-50 rounded-lg transition-colors">
                <X className="w-5 h-5 text-stone" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh] space-y-6">
              <div className="flex items-center gap-4">
                <span className="font-sans text-stone">Status:</span>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusUpdate(selectedOrder.id, e.target.value)}
                  className="px-3 py-1.5 rounded-lg font-sans text-sm font-medium border border-border bg-white text-charcoal cursor-pointer focus:ring-2 focus:ring-indigo-500"
                >
                  {statusOptions.map(status => (
                    <option key={status.value} value={status.value}>{status.label}</option>
                  ))}
                </select>
              </div>

              <div className="bg-zinc-50 rounded-lg p-4">
                <h3 className="font-sans font-medium text-charcoal mb-2">Customer</h3>
                <p className="font-sans text-stone">{selectedOrder.user?.name}</p>
                <p className="font-sans text-sm text-stone">{selectedOrder.user?.email}</p>
                {selectedOrder.user?.phone && (
                  <p className="font-sans text-sm text-stone">{selectedOrder.user.phone}</p>
                )}
              </div>

              {selectedOrder.shippingAddress && (
                <div className="bg-zinc-50 rounded-lg p-4">
                  <h3 className="font-sans font-medium text-charcoal mb-2">Shipping Address</h3>
                  <p className="font-sans text-stone">
                    {selectedOrder.shippingAddress.street}<br />
                    {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state}<br />
                    {selectedOrder.shippingAddress.pincode}
                  </p>
                </div>
              )}

              <div>
                <h3 className="font-sans font-medium text-charcoal mb-3">Items</h3>
                <div className="space-y-3">
                  {selectedOrder.items?.map((item) => (
                    <div key={item.id} className="flex items-center gap-4 p-3 bg-zinc-50 rounded-lg">
                      <div className="w-12 h-12 bg-white border border-border rounded-lg overflow-hidden">
                        {item.product?.images?.[0]?.url ? (
                          <img src={item.product.images[0].url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-6 h-6 text-stone" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-sans font-medium text-charcoal">{item.product?.name}</p>
                        <p className="font-sans text-sm text-stone">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-sans font-medium text-charcoal">{formatCurrency(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between font-sans text-stone">
                  <span>Subtotal</span>
                  <span>{formatCurrency(selectedOrder.subtotal || selectedOrder.total)}</span>
                </div>
                {selectedOrder.tax > 0 && (
                  <div className="flex justify-between font-sans text-stone">
                    <span>Tax</span>
                    <span>{formatCurrency(selectedOrder.tax)}</span>
                  </div>
                )}
                {selectedOrder.shipping > 0 && (
                  <div className="flex justify-between font-sans text-stone">
                    <span>Shipping</span>
                    <span>{formatCurrency(selectedOrder.shipping)}</span>
                  </div>
                )}
                <div className="flex justify-between font-serif text-lg font-bold text-charcoal pt-2 border-t border-border">
                  <span>Total</span>
                  <span>{formatCurrency(selectedOrder.total)}</span>
                </div>
              </div>

              {selectedOrder.statusHistory && selectedOrder.statusHistory.length > 0 && (
                <div>
                  <h3 className="font-sans font-medium text-charcoal mb-3">Status History</h3>
                  <div className="space-y-3">
                    {selectedOrder.statusHistory.map((history, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-zinc-50 border border-border flex items-center justify-center flex-shrink-0">
                          <span className="font-sans text-xs font-medium text-stone">{index + 1}</span>
                        </div>
                        <div>
                          <p className="font-sans font-medium text-charcoal">{history.status}</p>
                          <p className="font-sans text-sm text-stone">{history.note}</p>
                          <p className="font-sans text-xs text-muted">
                            {formatDate(history.createdAt)} by {history.changedBy}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
