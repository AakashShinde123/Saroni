'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, Package, ShieldCheck, Truck, ChevronDown, ChevronUp } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { ordersApi, api } from '@/lib/api';
import { shippingFor } from '@/lib/format';
import { StepIndicator } from '@/components/checkout/StepIndicator';
import { AddressStep } from '@/components/checkout/AddressStep';
import { PaymentStep } from '@/components/checkout/PaymentStep';

type PaymentMethod = 'GOKWIK' | 'COD';

interface Address {
  id: string;
  type: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
}

interface AddressFormData {
  fullName: string;
  phone: string;
  email: string;
  postalCode: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  type: string;
}

const COD_FEE = 40;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [error, setError] = useState('');
  const [gokwikNotice, setGokwikNotice] = useState('');
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [shippingAddressId, setShippingAddressId] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('GOKWIK');

  const shipping = shippingFor(subtotal);
  const codFee = paymentMethod === 'COD' ? COD_FEE : 0;
  const total = subtotal + shipping - couponDiscount + codFee;

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth/login?redirect=/checkout');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (isAuthenticated) fetchAddresses();
  }, [isAuthenticated]);

  const fetchAddresses = async () => {
    try {
      const res = await api.get('/users/addresses');
      const data = res.data;
      if (data.success && data.addresses?.length > 0) {
        setSavedAddresses(data.addresses);
        const def = data.addresses.find((a: Address) => a.isDefault) || data.addresses[0];
        setShippingAddressId(def.id);
      }
    } catch (err) {
      console.error('Fetch addresses error:', err);
    } finally {
      setLoadingAddresses(false);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const res = await fetch('/api/v1/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode, subtotal }),
      });
      const data = await res.json();
      if (data.success && data.discount) {
        setCouponDiscount(data.discount);
        setCouponApplied(true);
      } else {
        setError(data.error || data.message || 'Invalid coupon code');
        setTimeout(() => setError(''), 3000);
      }
    } catch {
      setError('Failed to apply coupon');
      setTimeout(() => setError(''), 3000);
    }
  };

  // Step 1 → 2: Address submitted
  const handleAddressNext = async (addressId: string, newAddressData?: AddressFormData) => {
    setLoading(true);
    setError('');
    try {
      let finalAddressId = addressId;
      if (newAddressData && !addressId) {
        const res = await api.post('/users/addresses', {
          ...newAddressData,
          isDefault: savedAddresses.length === 0,
        });
        const data = res.data;
        if (data.success) {
          finalAddressId = data.address.id;
          setSavedAddresses((prev) => [...prev, data.address]);
        } else {
          throw new Error(data.message || 'Failed to save address');
        }
      }
      if (!finalAddressId) {
        setError('Please select or add a shipping address');
        return;
      }
      setShippingAddressId(finalAddressId);
      setCompletedSteps((prev) => Array.from(new Set([...prev, 1])));
      setCurrentStep(2);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to save address');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Place order — COD places directly; GOKWIK creates the internal order (PENDING) then opens the GoKwik checkout session
  const handlePlaceOrder = async (method: PaymentMethod, razorpayData?: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
    setPaymentMethod(method);
    setLoading(true);
    setError('');

    try {
      const orderPayload: any = {
        shippingAddressId,
        paymentMethod: method,
        couponCode: couponApplied ? couponCode : undefined,
        customerNote: '',
        items: items.map((item) => ({ id: item.id, quantity: item.quantity })),
      };

      // Attach Razorpay payment info if present (online payment)
      if (razorpayData) {
        orderPayload.paymentData = razorpayData;
        orderPayload.paymentStatus = 'COMPLETED';
      }

      const orderRes = await ordersApi.create(orderPayload);

      if (orderRes.data.success) {
        const created = orderRes.data.order;

        // GoKwik: internal order is authoritative (PENDING). Open the GoKwik
        // checkout session; confirmation only arrives via the verified webhook.
        if (method === 'GOKWIK') {
          try {
            const sessionRes = await api.post('/payments/gokwik/session', { orderId: created.id });
            const session = sessionRes.data?.session;
            const url = session?.checkout_url || session?.redirect_url;
            if (url) { clearCart(); window.location.href = url; return; }
            throw new Error('GoKwik did not return a checkout URL. Your order is saved and unpaid — try COD or contact support.');
          } catch (gkErr: any) {
            const status = gkErr?.response?.status;
            clearCart();
            router.push(`/checkout/success?orderId=${created.id}&orderNumber=${created.orderNumber}&pending=1`);
            setGokwikNotice(
              status === 503
                ? 'GoKwik checkout is not active yet. Your order was saved as unpaid — no payment has been taken.'
                : 'GoKwik checkout could not be started. Your order was saved as unpaid — no payment has been taken.'
            );
            setLoading(false);
            return;
          }
        }

        setCompletedSteps((prev) => Array.from(new Set([...prev, 1, 2, 3])));
        setCurrentStep(3);
        clearCart();
        router.push(
          `/checkout/success?orderId=${created.id}&orderNumber=${created.orderNumber}`
        );
      } else {
        throw new Error(orderRes.data.message || 'Failed to create order');
      }
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          'Failed to place order. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // --- Guard states ---
  if (authLoading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-ivory flex flex-col items-center justify-center p-4 gap-4">
        <Package className="w-16 h-16 text-muted" />
        <h1 className="font-serif text-display text-charcoal">Your cart is empty</h1>
        <p className="font-sans text-stone">Add some products to continue</p>
        <Link
          href="/products"
          className="px-6 py-3 bg-gold text-white font-sans font-medium rounded-lg hover:bg-gold-dark transition-colors"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const subtotalDisplay = subtotal.toLocaleString('en-IN');
  const shippingDisplay = shipping === 0 ? 'FREE' : `₹${shipping}`;
  const totalDisplay = total.toLocaleString('en-IN');

  return (
    <div className="min-h-screen bg-ivory py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back link */}
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-stone hover:text-gold mb-6 transition-colors font-sans text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Cart
        </Link>

        {/* Step indicator */}
        <StepIndicator currentStep={currentStep} completedSteps={completedSteps} />

        {/* Error banner */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-card font-sans text-sm">
            {error}
          </div>
        )}

        <div className="grid lg:grid-cols-5 gap-8">
          {/* ── LEFT: Step panels ── */}
          <div className="lg:col-span-3">
            {/* Mobile collapsible summary */}
            <div className="lg:hidden mb-4">
              <button
                onClick={() => setSummaryOpen((o) => !o)}
                className="w-full flex items-center justify-between p-4 bg-white border border-border rounded-card font-sans text-sm text-charcoal"
              >
                <span className="font-medium">
                  Order summary · ₹{totalDisplay}
                </span>
                {summaryOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {summaryOpen && (
                <div className="bg-white border border-t-0 border-border rounded-b-card p-4 space-y-3">
                  <MobileOrderItems items={items} />
                  <OrderTotals
                    subtotal={subtotalDisplay}
                    shipping={shippingDisplay}
                    discount={couponDiscount}
                    codFee={paymentMethod === 'COD' ? COD_FEE : 0}
                    total={totalDisplay}
                  />
                </div>
              )}
            </div>

            {/* Step 1: Address */}
            {currentStep === 1 && (
              <div className="bg-white border border-border rounded-card p-6">
                {loadingAddresses ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin text-gold" />
                  </div>
                ) : (
                  <AddressStep
                    onNext={handleAddressNext}
                    existingAddresses={savedAddresses}
                    defaultEmail={user?.email || ''}
                    loading={loading}
                  />
                )}
              </div>
            )}

            {/* Step 2: Payment */}
            {currentStep === 2 && (
              <div className="bg-white border border-border rounded-card p-6">
                <PaymentStep
                  onSubmit={handlePlaceOrder}
                  loading={loading}
                  total={subtotal + shipping - couponDiscount}
                  codFee={COD_FEE}
                  userEmail={user?.email}
                  userName={user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : undefined}
                  userPhone={user?.phone || undefined}
                />
              </div>
            )}
          </div>

          {/* ── RIGHT: Persistent order summary (desktop) ── */}
          <div className="hidden lg:block lg:col-span-2">
            <div className="bg-white border border-border rounded-card p-6 sticky top-24 space-y-5">
              <h2 className="font-serif text-heading text-charcoal">Order Summary</h2>

              {/* Items */}
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-14 h-14 bg-ivory border border-border rounded-lg overflow-hidden flex-shrink-0">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-5 h-5 text-muted" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-sans text-sm font-medium text-charcoal truncate">{item.name}</p>
                      <p className="font-sans text-xs text-stone">Qty: {item.quantity}</p>
                      <p className="font-sans text-sm font-semibold text-charcoal">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              <div className="pt-4 border-t border-border">
                <label className="block text-xs font-sans font-medium text-charcoal mb-2">Coupon Code</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    disabled={couponApplied}
                    placeholder="WELCOME10"
                    className="flex-1 px-3 py-2 border border-border rounded-lg text-sm font-sans focus:outline-none focus:ring-2 focus:ring-forest disabled:bg-ivory disabled:text-muted"
                  />
                  {couponApplied ? (
                    <span className="px-3 py-2 bg-success/10 text-success rounded-lg text-xs font-sans flex items-center">
                      Applied
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-3 py-2 bg-stone/10 text-stone rounded-lg text-sm font-sans hover:bg-stone/20 transition-colors"
                    >
                      Apply
                    </button>
                  )}
                </div>
              </div>

              {/* Totals */}
              <OrderTotals
                subtotal={subtotalDisplay}
                shipping={shippingDisplay}
                discount={couponDiscount}
                codFee={paymentMethod === 'COD' ? COD_FEE : 0}
                total={totalDisplay}
              />

              {/* Trust badges */}
              <div className="pt-4 border-t border-border flex items-center gap-4 text-xs font-sans text-stone">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-success" />
                  Secure Checkout
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-forest" />
                  Fast Delivery
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ──

function MobileOrderItems({ items }: { items: any[] }) {
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.id} className="flex justify-between text-sm font-sans text-charcoal">
          <span className="truncate flex-1 text-stone">
            {item.name} × {item.quantity}
          </span>
          <span className="ml-3 flex-shrink-0 font-medium">
            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
          </span>
        </div>
      ))}
    </div>
  );
}

function OrderTotals({
  subtotal,
  shipping,
  discount,
  codFee,
  total,
}: {
  subtotal: string;
  shipping: string;
  discount: number;
  codFee: number;
  total: string;
}) {
  return (
    <div className="space-y-2 font-sans text-sm">
      <div className="flex justify-between text-stone">
        <span>Subtotal</span>
        <span>₹{subtotal}</span>
      </div>
      {discount > 0 && (
        <div className="flex justify-between text-success">
          <span>Coupon Discount</span>
          <span>−₹{discount.toLocaleString('en-IN')}</span>
        </div>
      )}
      <div className="flex justify-between text-stone">
        <span>Shipping</span>
        <span className={shipping === 'FREE' ? 'text-success font-medium' : ''}>{shipping}</span>
      </div>
      {codFee > 0 && (
        <div className="flex justify-between text-amber-700">
          <span>COD Handling Fee</span>
          <span>₹{codFee}</span>
        </div>
      )}
      <div className="flex justify-between font-semibold text-charcoal text-base pt-2 border-t border-border">
        <span>Total</span>
        <span>₹{total}</span>
      </div>
    </div>
  );
}
