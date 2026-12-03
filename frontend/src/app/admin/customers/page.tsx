'use client';

import { useState, useEffect } from 'react';
import {
  Search, User, Mail, Phone, MapPin, ShoppingBag, X,
  CheckCircle, XCircle, Eye
} from 'lucide-react';
import { Badge, Button } from '@/components/ui';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
  lastOrderAt: string | null;
  addresses: Address[];
}

interface Address {
  id: string;
  type: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  itemCount: number;
  createdAt: string;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, blocked: 0 });

  useEffect(() => {
    fetchCustomers();
    fetchStats();
  }, [page, searchQuery, statusFilter]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/v1/admin/customers/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data.data || { total: 0, active: 0, inactive: 0, blocked: 0 });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        ...(searchQuery && { search: searchQuery }),
        ...(statusFilter && { status: statusFilter })
      });

      const response = await fetch(`/api/v1/admin/customers?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setCustomers(data.data.customers || []);
        setTotalPages(data.data.totalPages || 1);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerDetails = async (customerId: string) => {
    try {
      const token = localStorage.getItem('adminToken');
      const [customerRes, ordersRes] = await Promise.all([
        fetch(`/api/v1/admin/customers/${customerId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`/api/v1/admin/customers/${customerId}/orders`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (customerRes.ok) {
        const customerData = await customerRes.json();
        setSelectedCustomer(customerData.data);
      }

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        setCustomerOrders(ordersData.data || []);
      }

      setShowModal(true);
    } catch (error) {
      console.error('Error fetching customer details:', error);
    }
  };

  const updateCustomerStatus = async (customerId: string, status: string) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/v1/admin/customers/${customerId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        fetchCustomers();
        fetchStats();
        if (selectedCustomer?.id === customerId) {
          setSelectedCustomer({ ...selectedCustomer, status: status as Customer['status'] });
        }
      }
    } catch (error) {
      console.error('Error updating customer status:', error);
    }
  };

  const getStatusBadgeVariant = (status: string): 'forest' | 'muted' | 'destructive' => {
    if (status === 'ACTIVE') return 'forest';
    if (status === 'BLOCKED') return 'destructive';
    return 'muted';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-charcoal">Customers</h1>
          <p className="font-sans text-stone mt-1">Manage your customer base</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Customers', value: stats.total, icon: User, variant: 'default' as const },
          { label: 'Active', value: stats.active, icon: CheckCircle, variant: 'forest' as const },
          { label: 'Inactive', value: stats.inactive, icon: XCircle, variant: 'muted' as const },
          { label: 'Blocked', value: stats.blocked, icon: XCircle, variant: 'destructive' as const },
        ].map(({ label, value, icon: Icon, variant }) => (
          <div key={label} className="bg-white border border-border rounded-card p-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${
                variant === 'forest' ? 'bg-zinc-900/10' :
                variant === 'destructive' ? 'bg-destructive/10' :
                variant === 'muted' ? 'bg-muted/10' : 'bg-indigo-500/10'
              }`}>
                <Icon className={`w-5 h-5 ${
                  variant === 'forest' ? 'text-zinc-800' :
                  variant === 'destructive' ? 'text-destructive' :
                  variant === 'muted' ? 'text-stone' : 'text-indigo-700'
                }`} />
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-charcoal">{value}</p>
                <p className="font-sans text-sm text-stone">{label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white border border-border rounded-card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone" />
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              className="w-full pl-10 pr-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal placeholder:text-muted"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans text-charcoal bg-white"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="BLOCKED">Blocked</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white border border-border rounded-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-300 mx-auto"></div>
            <p className="font-sans text-stone mt-2">Loading customers...</p>
          </div>
        ) : customers.length === 0 ? (
          <div className="p-8 text-center">
            <User className="w-12 h-12 text-muted mx-auto" />
            <p className="font-sans text-stone mt-2">No customers found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-zinc-50 border-b border-border">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-sans font-semibold text-stone uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 text-left text-xs font-sans font-semibold text-stone uppercase tracking-wider">Contact</th>
                  <th className="px-6 py-4 text-left text-xs font-sans font-semibold text-stone uppercase tracking-wider">Orders</th>
                  <th className="px-6 py-4 text-left text-xs font-sans font-semibold text-stone uppercase tracking-wider">Total Spent</th>
                  <th className="px-6 py-4 text-left text-xs font-sans font-semibold text-stone uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-sans font-semibold text-stone uppercase tracking-wider">Joined</th>
                  <th className="px-6 py-4 text-right text-xs font-sans font-semibold text-stone uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-zinc-900/10 rounded-full flex items-center justify-center text-zinc-800 font-sans font-semibold">
                          {customer.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-sans font-medium text-charcoal">{customer.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 font-sans text-sm text-stone">
                          <Mail className="w-4 h-4" />
                          {customer.email}
                        </div>
                        <div className="flex items-center gap-2 font-sans text-sm text-stone">
                          <Phone className="w-4 h-4" />
                          {customer.phone || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <ShoppingBag className="w-4 h-4 text-stone" />
                        <span className="font-sans font-medium text-charcoal">{customer.totalOrders}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-sans font-medium text-charcoal">
                      {formatCurrency(customer.totalSpent)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={getStatusBadgeVariant(customer.status)}>
                        {customer.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 font-sans text-sm text-stone">
                      {formatDate(customer.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => fetchCustomerDetails(customer.id)}
                          className="p-2 hover:bg-zinc-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-5 h-5 text-stone hover:text-zinc-800" />
                        </button>
                        <select
                          value={customer.status}
                          onChange={(e) => updateCustomerStatus(customer.id, e.target.value)}
                          className="font-sans text-sm border border-border rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-charcoal bg-white"
                        >
                          <option value="ACTIVE">Active</option>
                          <option value="INACTIVE">Inactive</option>
                          <option value="BLOCKED">Blocked</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-border flex items-center justify-between">
            <p className="font-sans text-sm text-stone">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 border border-border rounded-lg font-sans text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-50 transition-colors text-charcoal"
              >
                Previous
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 border border-border rounded-lg font-sans text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-50 transition-colors text-charcoal"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Customer Details Modal */}
      {showModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-border rounded-card max-w-3xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-charcoal">Customer Details</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-zinc-50 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-stone" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-16 h-16 bg-zinc-900/10 rounded-card flex items-center justify-center text-zinc-800 text-2xl font-serif font-bold">
                  {selectedCustomer.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h3 className="font-serif text-xl font-bold text-charcoal">{selectedCustomer.name}</h3>
                  <div className="flex flex-wrap gap-4 mt-2 font-sans text-sm text-stone">
                    <span className="flex items-center gap-1">
                      <Mail className="w-4 h-4" />
                      {selectedCustomer.email}
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone className="w-4 h-4" />
                      {selectedCustomer.phone || 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-3">
                    <Badge variant={getStatusBadgeVariant(selectedCustomer.status)}>
                      {selectedCustomer.status}
                    </Badge>
                    <span className="font-sans text-sm text-stone">
                      Customer since {formatDate(selectedCustomer.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                  { label: 'Total Orders', value: selectedCustomer.totalOrders },
                  { label: 'Total Spent', value: formatCurrency(selectedCustomer.totalSpent) },
                  { label: 'Avg. Order Value', value: selectedCustomer.totalOrders > 0 ? formatCurrency(selectedCustomer.totalSpent / selectedCustomer.totalOrders) : '₹0' },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-zinc-50 rounded-lg p-4 text-center">
                    <p className="font-serif text-2xl font-bold text-charcoal">{value}</p>
                    <p className="font-sans text-sm text-stone">{label}</p>
                  </div>
                ))}
              </div>

              {selectedCustomer.addresses && selectedCustomer.addresses.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-sans font-semibold text-charcoal mb-3">Saved Addresses</h4>
                  <div className="space-y-3">
                    {selectedCustomer.addresses.map((address) => (
                      <div key={address.id} className="bg-zinc-50 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <MapPin className="w-5 h-5 text-stone mt-0.5" />
                            <div>
                              <p className="font-sans font-medium text-charcoal">{address.type}</p>
                              <p className="font-sans text-sm text-stone">
                                {address.line1}
                                {address.line2 && `, ${address.line2}`}
                              </p>
                              <p className="font-sans text-sm text-stone">
                                {address.city}, {address.state} - {address.pincode}
                              </p>
                            </div>
                          </div>
                          {address.isDefault && (
                            <Badge variant="forest">Default</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-sans font-semibold text-charcoal mb-3">Recent Orders</h4>
                {customerOrders.length === 0 ? (
                  <div className="bg-zinc-50 rounded-lg p-6 text-center">
                    <ShoppingBag className="w-10 h-10 text-muted mx-auto" />
                    <p className="font-sans text-stone mt-2">No orders yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {customerOrders.map((order) => (
                      <div key={order.id} className="bg-zinc-50 rounded-lg p-4 flex items-center justify-between">
                        <div>
                          <p className="font-sans font-medium text-charcoal">#{order.orderNumber}</p>
                          <p className="font-sans text-sm text-stone">
                            {order.itemCount} items • {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-sans font-medium text-charcoal">{formatCurrency(order.total)}</p>
                          <Badge variant={
                            order.status === 'DELIVERED' ? 'forest' :
                            order.status === 'CANCELLED' ? 'destructive' : 'gold'
                          }>
                            {order.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 pt-6 border-t border-border">
                <h4 className="font-sans font-semibold text-charcoal mb-3">Update Status</h4>
                <div className="flex gap-2">
                  <Button
                    variant={selectedCustomer.status === 'ACTIVE' ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => updateCustomerStatus(selectedCustomer.id, 'ACTIVE')}
                  >
                    Active
                  </Button>
                  <Button
                    variant={selectedCustomer.status === 'INACTIVE' ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => updateCustomerStatus(selectedCustomer.id, 'INACTIVE')}
                  >
                    Inactive
                  </Button>
                  <Button
                    variant={selectedCustomer.status === 'BLOCKED' ? 'destructive' : 'ghost'}
                    size="sm"
                    onClick={() => updateCustomerStatus(selectedCustomer.id, 'BLOCKED')}
                  >
                    Blocked
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
