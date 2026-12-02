'use client';

import { useState, ChangeEvent } from 'react';
import { MapPin, Check, Truck } from 'lucide-react';
import { Button } from '@/components/ui/Button';

// Mock delivery data — replace with real API call when ready
const MOCK_PINCODES: Record<string, { city: string; state: string; days: string }> = {
  '110001': { city: 'New Delhi', state: 'Delhi', days: '2–3 business days' },
  '400001': { city: 'Mumbai', state: 'Maharashtra', days: '2–4 business days' },
  '560001': { city: 'Bengaluru', state: 'Karnataka', days: '3–5 business days' },
  '600001': { city: 'Chennai', state: 'Tamil Nadu', days: '3–5 business days' },
  '700001': { city: 'Kolkata', state: 'West Bengal', days: '3–5 business days' },
  '500001': { city: 'Hyderabad', state: 'Telangana', days: '3–5 business days' },
  '411001': { city: 'Pune', state: 'Maharashtra', days: '2–4 business days' },
  '380001': { city: 'Ahmedabad', state: 'Gujarat', days: '3–5 business days' },
};

type CheckStatus = 'idle' | 'available' | 'unavailable';

export function PincodeCheck() {
  const [pincode, setPincode] = useState('');
  const [status, setStatus] = useState<CheckStatus>('idle');
  const [deliveryInfo, setDeliveryInfo] = useState<{ city: string; state: string; days: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    setPincode(val);
    if (status !== 'idle') {
      setStatus('idle');
      setDeliveryInfo(null);
      setError('');
    }
  };

  const handleCheck = async () => {
    if (pincode.length !== 6) {
      setError('Please enter a valid 6-digit pincode');
      return;
    }
    setError('');
    setLoading(true);

    // Simulate network latency
    await new Promise((r) => setTimeout(r, 600));

    const info = MOCK_PINCODES[pincode];
    if (info) {
      setDeliveryInfo(info);
      setStatus('available');
    } else {
      // Simulate ~70% coverage for non-mocked pins starting with 1-8
      const firstDigit = parseInt(pincode[0], 10);
      if (firstDigit >= 1 && firstDigit <= 8) {
        setDeliveryInfo({ city: '', state: '', days: '5–7 business days' });
        setStatus('available');
      } else {
        setStatus('unavailable');
      }
    }
    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleCheck();
  };

  return (
    <div className="border border-border rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-2 text-stone text-sm font-sans font-medium">
        <MapPin size={15} className="text-gold flex-shrink-0" />
        <span>Check delivery availability</span>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          inputMode="numeric"
          value={pincode}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Enter 6-digit pincode"
          maxLength={6}
          className="flex-1 border border-border rounded-lg px-3 py-2 font-sans text-sm text-charcoal placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent transition-shadow"
        />
        <Button
          variant="secondary"
          size="sm"
          loading={loading}
          onClick={handleCheck}
          disabled={pincode.length !== 6}
        >
          Check
        </Button>
      </div>

      {error && (
        <p className="text-destructive text-xs font-sans">{error}</p>
      )}

      {status === 'available' && deliveryInfo && (
        <div className="flex items-start gap-2 text-sm font-sans animate-fade-in-up">
          <div className="mt-0.5 w-4 h-4 rounded-full bg-success/15 flex items-center justify-center flex-shrink-0">
            <Check size={10} className="text-success" />
          </div>
          <div>
            <p className="text-success font-medium">
              Delivery available{deliveryInfo.city ? ` in ${deliveryInfo.city}, ${deliveryInfo.state}` : ''}
            </p>
            <p className="text-stone flex items-center gap-1 mt-0.5">
              <Truck size={12} />
              Estimated delivery: {deliveryInfo.days}
            </p>
          </div>
        </div>
      )}

      {status === 'unavailable' && (
        <div className="text-sm font-sans text-destructive animate-fade-in-up">
          Sorry, delivery is not available at this pincode yet.
        </div>
      )}
    </div>
  );
}
