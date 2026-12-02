'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Package, CheckCircle, Clock, Truck, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ordersApi } from '@/lib/api';
import { AccountSidebar } from '@/components/account/AccountSidebar';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

type BadgeVariant = 'forest' | 'gold' | 'muted' | 'destructive' | 'default' | 'success';

const statusBadge: Record<string, { variant: BadgeVariant; label: string }> = {
  PENDING:    { variant: 'gold',        label: 'Pending' },
  CONFIRMED:  { variant: 'gold',        label: 'Confirmed' },
  PROCESSING: { variant: 'gold',        label: 'Processing' },
  SHIPPED:    { variant: 'default',     label: 'Shipped' },
  DELIVERED:  { variant: 'forest',      label: 'Delivered' },
  CANCELLED:  { variant: 'muted',       label: 'Cancelled' },
};

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case 'DELIVERED': return <CheckCircle size={14} />;
    case 'SHIPPED':   return <Truck size={14} />;
    default:          return <Clock size={14} />;
  }
}

export default function OrdersPage() {
  const searchParams = useSearchParams();
  const success = searchParams.get('success');
  // Track-order forwards the entered number here as ?q= — filter by it if present
  const trackingQuery = (searchParams.get('q') || '').trim();
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) loadOrders();
    else setLoading(false);
  }, [isAuthenticated]);

  const loadOrders = async () => {
    try {
      const res = await ordersApi.getAll();
      setOrders(res.data.orders || []);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const visibleOrders = trackingQuery
    ? orders.filter((o) => (o.orderNumber || '').toLowerCase().includes(trackingQuery.toLowerCase()))
    : orders;

  if (!isAuthenticated && !loading) {
    return (
      <div className="min-h-screen bg-ivory flex flex-col items-center justify-center gap-4">
        <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center">
          <Package size={32} className="text-gold" />
        </div>
        <h1 className="font-serif text-2xl font-semibold text-charcoal">Sign in to view orders</h1>
        <Link href="/auth/login">
          <Button>Sign In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex gap-8 items-start">
          <AccountSidebar />

          <main className="flex-1 min-w-0">
            <div className="mb-6">
              <h1 className="font-serif text-2xl text-charcoal font-semibold">My Orders</h1>
              <p className="text-stone text-sm mt-1">Track and manage your orders</p>
            </div>

            {success && (
              <div className="mb-6 px-4 py-3 bg-success/10 border border-success/20 rounded-lg flex items-center gap-3">
                <CheckCircle className="text-success shrink-0" size={20} />
                <div>
                  <p className="font-sans font-medium text-success">Order placed successfully!</p>
                  <p className="text-sm text-success/80">You will receive a confirmation SMS shortly.</p>
                </div>
              </div>
            )}

            {loading ? (
              <div className="flex justify-center py-20">
                <div className="w-10 h-10 rounded-full border-2 border-gold border-t-transparent animate-spin" />
              </div>
            ) : visibleOrders.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package size={32} className="text-gold" />
                </div>
                {trackingQuery ? (
                  <>
                    <h2 className="font-serif text-lg font-semibold text-charcoal mb-2">No order found</h2>
                    <p className="text-stone text-sm mb-5">No order matches &ldquo;{trackingQuery}&rdquo; in your order history.</p>
                  </>
                ) : (
                  <>
                    <h2 className="font-serif text-lg font-semibold text-charcoal mb-2">No orders yet</h2>
                    <p className="text-stone text-sm mb-5">Start shopping to see your orders here</p>
                    <Link href="/products">
                      <Button>Start Shopping</Button>
                    </Link>
                  </>
                )}
              </Card>
            ) : (
              <div className="space-y-4">
                {visibleOrders.map((order) => {
                  const badge = statusBadge[order.status] ?? { variant: 'muted' as BadgeVariant, label: order.status };
                  return (
                    <Card key={order.id} hover className="p-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-xs text-stone font-sans uppercase tracking-wide mb-1">
                            Order #{order.orderNumber}
                          </p>
                          <p className="font-sans font-semibold text-charcoal">
                            {order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''} &nbsp;&middot;&nbsp; ₹{Number(order.total).toLocaleString('en-IN')}
                          </p>
                          <p className="text-xs text-stone mt-1">
                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                              year: 'numeric', month: 'short', day: 'numeric',
                            })}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge variant={badge.variant}>
                            <StatusIcon status={order.status} />
                            <span className="ml-1">{badge.label}</span>
                          </Badge>
                          <Link
                            href={`/orders/${order.id}`}
                            className="inline-flex items-center gap-1 text-sm font-sans font-medium text-gold-dark hover:text-gold transition-colors"
                          >
                            View Details
                            <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
