'use client';

import { useState } from 'react';
import { Smartphone, Banknote, ShieldCheck, ExternalLink, CreditCard } from 'lucide-react';

// Payment architecture (spec PART 10): GoKwik is the primary checkout &
// payment experience. Razorpay is retired from the active checkout; Easebuzz
// stays isolated in the backend and is not offered as an active method.
type PaymentMethod = 'GOKWIK' | 'COD';

interface PaymentStepProps {
  onSubmit: (method: PaymentMethod, razorpayData?: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => void;
  loading?: boolean;
  total: number;
  codFee?: number;
  orderId?: string;
  userEmail?: string;
  userName?: string;
  userPhone?: string;
}

const COD_FEE = 40;

export function PaymentStep({ onSubmit, loading = false, total, codFee = COD_FEE }: PaymentStepProps) {
  const [selected, setSelected] = useState<PaymentMethod>('GOKWIK');
  const [error, setError] = useState('');

  const effectiveTotal = selected === 'COD' ? total + codFee : total;

  const handlePay = () => {
    setError('');
    if (selected === 'GOKWIK') {
      // The parent checkout flow creates the internal order first, then opens
      // the GoKwik checkout session. Confirmation arrives via the verified
      // backend webhook — never via this frontend callback.
      onSubmit('GOKWIK');
      return;
    }
    onSubmit('COD');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gold/10 rounded-xl flex items-center justify-center">
          <CreditCard className="w-5 h-5 text-gold" />
        </div>
        <div>
          <h2 className="font-serif text-heading text-charcoal">Payment Method</h2>
          <p className="text-sm font-sans text-stone">Choose how you want to pay</p>
        </div>
      </div>

      <div className="space-y-3">
        {/* GoKwik — primary */}
        <label
          className={`flex items-center gap-4 rounded-xl border p-4 cursor-pointer transition ${selected === 'GOKWIK' ? 'border-forest bg-mint/10' : 'border-border bg-white hover:border-stone'}`}
        >
          <input
            type="radio"
            name="paymentMethod"
            value="GOKWIK"
            checked={selected === 'GOKWIK'}
            onChange={() => setSelected('GOKWIK')}
            className="h-4 w-4 accent-forest"
          />
          <span className="w-8 h-8 bg-forest rounded-md grid place-items-center flex-shrink-0">
            <Smartphone className="w-4 h-4 text-ivory" />
          </span>
          <span className="flex-1">
            <span className="block font-sans font-medium text-charcoal">GoKwik Checkout</span>
            <span className="block font-sans text-sm text-stone">UPI, cards, wallets & netbanking with verified COD checkout</span>
          </span>
          <ExternalLink className="w-4 h-4 text-stone" />
        </label>

        {/* COD */}
        <label
          className={`flex items-center gap-4 rounded-xl border p-4 cursor-pointer transition ${selected === 'COD' ? 'border-forest bg-mint/10' : 'border-border bg-white hover:border-stone'}`}
        >
          <input
            type="radio"
            name="paymentMethod"
            value="COD"
            checked={selected === 'COD'}
            onChange={() => setSelected('COD')}
            className="h-4 w-4 accent-forest"
          />
          <span className="w-8 h-8 bg-champagne rounded-md grid place-items-center flex-shrink-0">
            <Banknote className="w-4 h-4 text-forest" />
          </span>
          <span className="flex-1">
            <span className="block font-sans font-medium text-charcoal">Cash on Delivery</span>
            <span className="block font-sans text-sm text-stone">Pay when your order arrives{codFee ? ` · ₹${codFee} handling fee` : ''}</span>
          </span>
        </label>
      </div>

      {error && <p className="font-sans text-sm text-destructive">{error}</p>}

      <div className="rounded-xl bg-ivory border border-border p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-forest flex-shrink-0 mt-0.5" />
        <p className="font-sans text-sm text-charcoal/70">
          {selected === 'COD' ? (
            <>Place your order now and pay <span className="font-medium text-charcoal">₹{effectiveTotal.toLocaleString('en-IN')}</span> on delivery.</>
          ) : (
            <>You will be handed over to <span className="font-medium text-charcoal">GoKwik&apos;s secure checkout</span> to complete payment of <span className="font-medium text-charcoal">₹{total.toLocaleString('en-IN')}</span>.</>
          )}
        </p>
      </div>

      <button
        onClick={handlePay}
        disabled={loading}
        className="btn btn-forest w-full disabled:opacity-60"
      >
        {loading ? 'Placing order…' : selected === 'COD' ? `Place order · ₹${effectiveTotal.toLocaleString('en-IN')}` : 'Continue to GoKwik Checkout'}
      </button>
    </div>
  );
}
