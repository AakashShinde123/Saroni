'use client';

import { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Package, MapPin, Phone, FileText, ArrowLeft, Headphones, RotateCcw } from 'lucide-react';
import { AccountSidebar } from '@/components/account/AccountSidebar';
import { OrderTimeline } from '@/components/account/OrderTimeline';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  createdAt: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  tax: number;
  total: number;
  shippingAddress: {
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
  };
  paymentMethod: string;
  paymentStatus: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  statusHistory?: { status: string; createdAt: string }[];
}

type BadgeVariant = 'forest' | 'gold' | 'muted' | 'destructive' | 'default' | 'success';

const statusBadge: Record<string, { variant: BadgeVariant; label: string }> = {
  PENDING:    { variant: 'gold',   label: 'Pending' },
  CONFIRMED:  { variant: 'gold',   label: 'Confirmed' },
  PROCESSING: { variant: 'gold',   label: 'Processing' },
  SHIPPED:    { variant: 'default', label: 'Shipped' },
  DELIVERED:  { variant: 'forest', label: 'Delivered' },
  CANCELLED:  { variant: 'muted',  label: 'Cancelled' },
};

export default function OrderDetailPage() {
  const params = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchOrder(); }, [params.id]);

  const fetchOrder = async () => {
    try {
      const token = Cookies.get('accessToken');
      const res = await fetch(`/api/v1/orders/${params.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setOrder(data.order);
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  // Build timestamps map from statusHistory
  const buildTimestamps = (order: Order) => {
    const map: Record<string, string> = {};
    const statusMap: Record<string, string> = {
      PENDING: 'PENDING',
      CONFIRMED: 'CONFIRMED',
      PROCESSING: 'CONFIRMED',
      SHIPPED: 'SHIPPED',
      OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
      DELIVERED: 'DELIVERED',
    };
    order.statusHistory?.forEach((h) => {
      const key = statusMap[h.status];
      if (key && !map[key]) map[key] = h.createdAt;
    });
    if (!map['PENDING']) map['PENDING'] = order.createdAt;
    return map;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-gold border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-ivory flex flex-col items-center justify-center gap-4">
        <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center">
          <Package size={32} className="text-gold" />
        </div>
        <h2 className="font-serif text-xl font-semibold text-charcoal">Order not found</h2>
        <Link href="/orders">
          <Button variant="secondary">
            <ArrowLeft size={15} />
            Back to Orders
          </Button>
        </Link>
      </div>
    );
  }

  const badge = statusBadge[order.status] ?? { variant: 'muted' as BadgeVariant, label: order.status };
  const timestamps = buildTimestamps(order);

  return (
    <div className="min-h-screen bg-ivory py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex gap-8 items-start">
          <AccountSidebar />

          <main className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-6">
              <div>
                <Link
                  href="/orders"
                  className="inline-flex items-center gap-1.5 text-sm text-stone hover:text-charcoal transition-colors mb-3"
                >
                  <ArrowLeft size={15} />
                  Back to Orders
                </Link>
                <h1 className="font-serif text-2xl text-charcoal font-semibold">
                  Order #{order.orderNumber}
                </h1>
                <p className="text-stone text-sm mt-1">
                  Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric', month: 'long', day: 'numeric',
                  })}
                </p>
              </div>
              <Badge variant={badge.variant} className="self-start">{badge.label}</Badge>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column */}
              <div className="lg:col-span-2 space-y-6">

                {/* Timeline */}
                {order.status !== 'CANCELLED' && (
                  <Card className="p-6">
                    <h2 className="font-sans font-semibold text-charcoal mb-5">Order Progress</h2>
                    <OrderTimeline currentStatus={order.status} timestamps={timestamps} />
                    {order.trackingNumber && (
                      <div className="mt-5 pt-5 border-t border-border">
                        <p className="text-sm text-stone">
                          <span className="font-medium text-charcoal">Tracking Number:</span>{' '}
                          {order.trackingNumber}
                        </p>
                        {order.estimatedDelivery && (
                          <p className="text-sm text-stone mt-1">
                            <span className="font-medium text-charcoal">Estimated Delivery:</span>{' '}
                            {order.estimatedDelivery}
                          </p>
                        )}
                      </div>
                    )}
                  </Card>
                )}

                {/* Order Items */}
                <Card className="p-6">
                  <h2 className="font-sans font-semibold text-charcoal mb-5">Order Items</h2>
                  <div className="space-y-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 pb-4 border-b border-border last:border-0 last:pb-0">
                        <div className="w-16 h-16 bg-ivory rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <Package size={20} className="text-muted" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-sans font-medium text-charcoal truncate">{item.name}</h3>
                          <p className="text-xs text-stone mt-0.5">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-sans font-semibold text-charcoal shrink-0">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Price Summary */}
                  <div className="mt-5 pt-5 border-t border-border space-y-2">
                    <div className="flex justify-between text-sm text-stone">
                      <span>Subtotal</span>
                      <span>₹{Number(order.subtotal).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-sm text-stone">
                      <span>Shipping</span>
                      <span>{order.shippingFee === 0 ? 'FREE' : `₹${order.shippingFee}`}</span>
                    </div>
                    {order.discount > 0 && (
                      <div className="flex justify-between text-sm text-success">
                        <span>Discount</span>
                        <span>−₹{Number(order.discount).toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm text-stone">
                      <span>Tax (GST)</span>
                      <span>₹{Number(order.tax).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between font-sans font-semibold text-charcoal text-base pt-2 border-t border-border">
                      <span>Total</span>
                      <span>₹{Number(order.total).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Right Column */}
              <div className="space-y-5">
                {/* Shipping Address */}
                <Card className="p-5">
                  <h2 className="font-sans font-semibold text-charcoal mb-4 flex items-center gap-2">
                    <MapPin size={16} className="text-gold" />
                    Shipping Address
                  </h2>
                  <div className="space-y-1 text-sm text-stone">
                    <p className="font-medium text-charcoal">{order.shippingAddress.fullName}</p>
                    <p>{order.shippingAddress.line1}</p>
                    {order.shippingAddress.line2 && <p>{order.shippingAddress.line2}</p>}
                    <p>{order.shippingAddress.city}, {order.shippingAddress.state}</p>
                    <p>{order.shippingAddress.postalCode}</p>
                    <p className="flex items-center gap-1.5 mt-2">
                      <Phone size={12} className="shrink-0" />
                      {order.shippingAddress.phone}
                    </p>
                  </div>
                </Card>

                {/* Payment Info */}
                <Card className="p-5">
                  <h2 className="font-sans font-semibold text-charcoal mb-4 flex items-center gap-2">
                    <FileText size={16} className="text-gold" />
                    Payment
                  </h2>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-stone">Method</span>
                      <span className="text-charcoal font-medium">{order.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone">Status</span>
                      <span className={order.paymentStatus === 'PAID' ? 'text-success font-medium' : 'text-gold-dark font-medium'}>
                        {order.paymentStatus}
                      </span>
                    </div>
                  </div>
                </Card>

                {/* Actions */}
                <div className="space-y-3">
                  <Button variant="secondary" className="w-full">
                    <FileText size={15} />
                    Download Invoice
                  </Button>
                  {order.status === 'DELIVERED' && (
                    <Link href={`/returns/new?orderId=${order.id}`} className="block">
                      <Button variant="ghost" className="w-full border border-border">
                        <RotateCcw size={15} />
                        Request Return / Refund
                      </Button>
                    </Link>
                  )}
                  <Link
                    href={`/support/new?orderId=${order.id}&orderNumber=${order.orderNumber}`}
                    className="block"
                  >
                    <Button variant="ghost" className="w-full border border-border">
                      <Headphones size={15} />
                      Need Help?
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
