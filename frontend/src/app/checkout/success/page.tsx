'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Package, Truck, Home, ShoppingBag,
  Loader2, MapPin, CreditCard, Calendar, Phone,
} from 'lucide-react';
import { ordersApi } from '@/lib/api';
import { Button } from '@/components/ui/Button';

interface OrderItem {
  id: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

interface OrderAddress {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
}

interface OrderDetails {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  createdAt: string;
  items: OrderItem[];
  shippingAddress: OrderAddress;
}

// Animated SVG checkmark that draws itself on mount
function AnimatedCheck() {
  return (
    <div className="relative flex items-center justify-center">
      {/* Outer glow ring */}
      <span className="absolute inset-0 rounded-full bg-success/10 animate-ping" style={{ animationDuration: '1.4s', animationIterationCount: '1' }} />
      <div className="w-24 h-24 rounded-full bg-success/10 flex items-center justify-center">
        <svg
          viewBox="0 0 52 52"
          className="w-16 h-16"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Circle */}
          <circle
            cx="26"
            cy="26"
            r="24"
            stroke="#3D7A4A"
            strokeWidth="2.5"
            strokeDasharray="151"
            strokeDashoffset="151"
            style={{
              animation: 'draw-circle 500ms ease-out 100ms forwards',
            }}
          />
          {/* Checkmark */}
          <path
            d="M14.5 27l8 8 15-15"
            stroke="#3D7A4A"
            strokeWidth="2.5"
            strokeDasharray="34"
            strokeDashoffset="34"
            style={{
              animation: 'draw-check 400ms ease-out 600ms forwards',
            }}
          />
        </svg>
      </div>
      <style>{`
        @keyframes draw-circle {
          to { stroke-dashoffset: 0; }
        }
        @keyframes draw-check {
          to { stroke-dashoffset: 0; }
        }
      `}</style>
    </div>
  );
}

function paymentLabel(method?: string) {
  if (!method) return 'N/A';
  const map: Record<string, string> = {
    COD: 'Cash on Delivery',
    UPI: 'UPI Payment',
    CARD: 'Credit / Debit Card',
    WALLET: 'Wallet',
    NETBANKING: 'Net Banking',
  };
  return map[method] || method;
}

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const orderNumber = searchParams.get('orderNumber');

  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails();
    } else {
      setLoading(false);
    }
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      const res = await ordersApi.getById(orderId!);
      if (res.data.success) {
        setOrder(res.data.order);
      } else {
        setError('Failed to load order details');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });

  const getEstimatedDelivery = () => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-gold mx-auto mb-4" />
          <p className="font-sans text-stone">Loading order details…</p>
        </div>
      </div>
    );
  }

  if (error || !orderId) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-destructive" />
          </div>
          <h1 className="font-serif text-display text-charcoal mb-2">Order Not Found</h1>
          <p className="font-sans text-stone mb-6">{error || 'No order ID provided'}</p>
          <Link href="/products">
            <Button variant="primary" size="lg">
              <ShoppingBag className="w-5 h-5" />
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory py-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">

        {/* ── Hero: animated check + heading ── */}
        <div className="text-center mb-10 animate-fade-in-up">
          <AnimatedCheck />
          <h1 className="font-serif text-display-lg text-charcoal mt-6 mb-2">Order Confirmed!</h1>
          <p className="font-sans text-stone">
            Thank you for your order. A confirmation will be sent to your email shortly.
          </p>
          {(order?.orderNumber || orderNumber) && (
            <p className="mt-3 font-sans text-sm text-muted">
              Order #{' '}
              <span className="font-semibold text-charcoal">{order?.orderNumber || orderNumber}</span>
            </p>
          )}
        </div>

        {/* ── Estimated delivery banner ── */}
        <div className="bg-white border border-border rounded-card p-5 flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-gold/10 rounded-xl flex items-center justify-center flex-shrink-0">
            <Calendar className="w-6 h-6 text-gold" />
          </div>
          <div>
            <p className="font-sans text-xs text-stone uppercase tracking-wide mb-0.5">Estimated Delivery</p>
            <p className="font-serif text-heading text-charcoal">{getEstimatedDelivery()}</p>
          </div>
        </div>

        {/* ── Order journey tracker ── */}
        <div className="bg-white border border-border rounded-card p-5 mb-6">
          <h3 className="font-sans font-semibold text-charcoal mb-4">Order Status</h3>
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto pb-2">
            {[
              { icon: <Package className="w-4 h-4" />, label: 'Confirmed', done: true },
              { icon: <Package className="w-4 h-4" />, label: 'Processing', done: false },
              { icon: <Truck className="w-4 h-4" />, label: 'Shipped', done: false },
              { icon: <Home className="w-4 h-4" />, label: 'Delivered', done: false },
            ].map((s, i, arr) => (
              <div key={s.label} className="flex items-center flex-shrink-0">
                <div className="flex flex-col items-center gap-1">
                  <div className={[
                    'w-8 h-8 rounded-full flex items-center justify-center',
                    s.done ? 'bg-success text-white' : 'bg-ivory border-2 border-border text-muted',
                  ].join(' ')}>
                    {s.icon}
                  </div>
                  <span className={`text-xs font-sans whitespace-nowrap ${s.done ? 'text-success font-medium' : 'text-muted'}`}>
                    {s.label}
                  </span>
                </div>
                {i < arr.length - 1 && (
                  <div className="w-8 sm:w-12 h-0.5 mb-4 mx-1 flex-shrink-0 bg-border" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── Address + Payment ── */}
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          {order?.shippingAddress && (
            <div className="bg-white border border-border rounded-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-forest/10 rounded-lg flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-forest" />
                </div>
                <h3 className="font-sans font-semibold text-charcoal text-sm">Delivery Address</h3>
              </div>
              <div className="font-sans text-sm text-stone space-y-1">
                <p className="font-medium text-charcoal">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.addressLine1}</p>
                {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state} –{' '}
                  {order.shippingAddress.postalCode}
                </p>
                <p className="flex items-center gap-1 pt-1 text-muted">
                  <Phone className="w-3.5 h-3.5" />
                  {order.shippingAddress.phone}
                </p>
              </div>
            </div>
          )}

          <div className="bg-white border border-border rounded-card p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-success/10 rounded-lg flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-success" />
              </div>
              <h3 className="font-sans font-semibold text-charcoal text-sm">Payment</h3>
            </div>
            <div className="font-sans text-sm space-y-2">
              <div className="flex justify-between text-stone">
                <span>Method</span>
                <span className="font-medium text-charcoal">{paymentLabel(order?.paymentMethod)}</span>
              </div>
              <div className="flex justify-between text-stone">
                <span>Status</span>
                <span className={`font-medium ${order?.paymentStatus === 'PAID' ? 'text-success' : 'text-amber-600'}`}>
                  {order?.paymentMethod === 'COD' ? 'Pay on Delivery' : order?.paymentStatus || 'PENDING'}
                </span>
              </div>
              {order?.createdAt && (
                <div className="flex justify-between text-stone">
                  <span>Date</span>
                  <span className="font-medium text-charcoal">{formatDate(order.createdAt)}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Order items ── */}
        {order?.items && order.items.length > 0 && (
          <div className="bg-white border border-border rounded-card p-5 mb-8">
            <h3 className="font-sans font-semibold text-charcoal mb-4">Order Items</h3>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 pb-4 border-b border-border last:border-0 last:pb-0">
                  <div className="w-14 h-14 bg-ivory border border-border rounded-lg flex items-center justify-center flex-shrink-0">
                    <Package className="w-5 h-5 text-muted" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-sans font-medium text-charcoal text-sm truncate">{item.productName}</p>
                    <p className="font-sans text-xs text-stone">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-sans font-semibold text-charcoal text-sm">
                      ₹{item.total.toLocaleString('en-IN')}
                    </p>
                    <p className="font-sans text-xs text-stone">
                      ₹{item.price.toLocaleString('en-IN')} each
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="mt-4 pt-4 border-t border-border space-y-2 font-sans text-sm">
              <div className="flex justify-between text-stone">
                <span>Subtotal</span>
                <span>₹{order.subtotal.toLocaleString('en-IN')}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Discount</span>
                  <span>−₹{order.discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-stone">
                <span>Shipping</span>
                <span className={order.shippingCost === 0 ? 'text-success' : ''}>
                  {order.shippingCost === 0 ? 'FREE' : `₹${order.shippingCost.toLocaleString('en-IN')}`}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-charcoal text-base pt-2 border-t border-border">
                <span>Total</span>
                <span>₹{order.total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        )}

        {/* ── CTAs ── */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
          <Link href={`/orders/${order?.id || ''}`}>
            <Button variant="secondary" size="lg" className="w-full sm:w-auto">
              <Package className="w-5 h-5" />
              Track Order
            </Button>
          </Link>
          <Link href="/products">
            <Button variant="primary" size="lg" className="w-full sm:w-auto">
              <ShoppingBag className="w-5 h-5" />
              Continue Shopping
            </Button>
          </Link>
        </div>

        {/* ── Help ── */}
        <p className="text-center font-sans text-xs text-muted">
          Need help?{' '}
          <a href="mailto:admin@saroni.life" className="underline hover:text-forest">
            admin@saroni.life
          </a>{' '}
          ·{' '}
          <a href="tel:+919876543210" className="underline hover:text-forest">
            +91 98765 43210
          </a>
        </p>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-ivory flex items-center justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-gold" />
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
