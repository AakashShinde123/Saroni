'use client';

import { useState, useEffect } from 'react';
import { Plus, Loader2, MapPin } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

interface Address {
  id: string;
  type: string;
  fullName: string;
  phone: string;
  email?: string;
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

interface AddressStepProps {
  onNext: (addressId: string, newAddressData?: AddressFormData) => void;
  existingAddresses: Address[];
  defaultEmail?: string;
  loading?: boolean;
}

// India pincode → city/state lookup via a free API
async function lookupPincode(pin: string): Promise<{ city: string; state: string } | null> {
  if (pin.length !== 6) return null;
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
    const data = await res.json();
    if (data?.[0]?.Status === 'Success' && data[0].PostOffice?.length > 0) {
      const po = data[0].PostOffice[0];
      return { city: po.District, state: po.State };
    }
  } catch {
    // silently fail – user can type manually
  }
  return null;
}

export function AddressStep({ onNext, existingAddresses, defaultEmail = '', loading = false }: AddressStepProps) {
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    existingAddresses.find((a) => a.isDefault)?.id || existingAddresses[0]?.id || ''
  );
  const [showNewForm, setShowNewForm] = useState(existingAddresses.length === 0);
  const [pinLookupLoading, setPinLookupLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<AddressFormData>>({});

  const [form, setForm] = useState<AddressFormData>({
    fullName: '',
    phone: '',
    email: defaultEmail,
    postalCode: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    type: 'HOME',
  });

  // Auto-fill city/state when pincode reaches 6 digits
  useEffect(() => {
    if (form.postalCode.length === 6) {
      setPinLookupLoading(true);
      lookupPincode(form.postalCode).then((result) => {
        if (result) {
          setForm((prev) => ({ ...prev, city: result.city, state: result.state }));
        }
        setPinLookupLoading(false);
      });
    }
  }, [form.postalCode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof AddressFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<AddressFormData> = {};
    if (!form.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!form.phone.trim() || !/^[6-9]\d{9}$/.test(form.phone.trim()))
      newErrors.phone = 'Enter a valid 10-digit Indian mobile number';
    if (!form.postalCode.trim() || !/^\d{6}$/.test(form.postalCode.trim()))
      newErrors.postalCode = 'Enter a valid 6-digit PIN code';
    if (!form.addressLine1.trim()) newErrors.addressLine1 = 'Address is required';
    if (!form.city.trim()) newErrors.city = 'City is required';
    if (!form.state.trim()) newErrors.state = 'State is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = () => {
    if (showNewForm) {
      if (!validate()) return;
      onNext('', form);
    } else {
      onNext(selectedAddressId);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gold/10 rounded-xl flex items-center justify-center">
          <MapPin className="w-5 h-5 text-gold" />
        </div>
        <div>
          <h2 className="font-serif text-heading text-charcoal">Shipping Address</h2>
          <p className="text-sm font-sans text-stone">Where should we deliver your order?</p>
        </div>
      </div>

      {/* Saved address radio cards */}
      {existingAddresses.length > 0 && !showNewForm && (
        <div className="space-y-3">
          {existingAddresses.map((addr) => (
            <label
              key={addr.id}
              className={[
                'flex items-start gap-3 p-4 border rounded-card cursor-pointer transition-all duration-200',
                selectedAddressId === addr.id
                  ? 'border-gold bg-gold/5 shadow-soft'
                  : 'border-border hover:border-gold/40',
              ].join(' ')}
            >
              <input
                type="radio"
                name="savedAddress"
                value={addr.id}
                checked={selectedAddressId === addr.id}
                onChange={() => setSelectedAddressId(addr.id)}
                className="mt-1 w-4 h-4 accent-gold"
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-sans font-semibold text-charcoal">{addr.fullName}</span>
                  <span className="px-2 py-0.5 bg-stone/10 text-stone text-xs rounded font-sans">{addr.type}</span>
                  {addr.isDefault && (
                    <span className="px-2 py-0.5 bg-gold/10 text-gold text-xs rounded font-sans">Default</span>
                  )}
                </div>
                <p className="text-sm font-sans text-stone">
                  {addr.addressLine1}
                  {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                </p>
                <p className="text-sm font-sans text-stone">
                  {addr.city}, {addr.state} – {addr.postalCode}
                </p>
                <p className="text-sm font-sans text-muted mt-1">{addr.phone}</p>
              </div>
            </label>
          ))}

          <button
            type="button"
            onClick={() => { setShowNewForm(true); setSelectedAddressId(''); }}
            className="w-full p-4 border-2 border-dashed border-border rounded-card text-stone hover:border-gold hover:text-gold transition-colors flex items-center justify-center gap-2 font-sans text-sm"
          >
            <Plus className="w-4 h-4" />
            Add New Address
          </button>
        </div>
      )}

      {/* New address form */}
      {showNewForm && (
        <div className="space-y-4">
          {existingAddresses.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setShowNewForm(false);
                const def = existingAddresses.find((a) => a.isDefault) || existingAddresses[0];
                setSelectedAddressId(def.id);
              }}
              className="text-sm font-sans text-gold hover:underline"
            >
              ← Use saved address
            </button>
          )}

          {/* PIN CODE FIRST */}
          <div className="relative">
            <Input
              label="PIN Code"
              name="postalCode"
              value={form.postalCode}
              onChange={handleChange}
              placeholder="e.g. 400001"
              maxLength={6}
              inputMode="numeric"
              pattern="\d{6}"
              required
              error={errors.postalCode}
            />
            {pinLookupLoading && (
              <Loader2 className="absolute right-3 top-9 w-4 h-4 animate-spin text-muted" />
            )}
          </div>

          {/* Name + Phone */}
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="As on delivery label"
              required
              error={errors.fullName}
            />
            <Input
              label="Mobile Number"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="10-digit mobile"
              inputMode="tel"
              maxLength={10}
              required
              error={errors.phone}
            />
          </div>

          {/* Email */}
          <Input
            label="Email (for order updates)"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
          />

          {/* Address lines */}
          <Input
            label="Address Line 1"
            name="addressLine1"
            value={form.addressLine1}
            onChange={handleChange}
            placeholder="House/Flat no., Building name, Street"
            required
            error={errors.addressLine1}
          />
          <Input
            label="Address Line 2"
            name="addressLine2"
            value={form.addressLine2}
            onChange={handleChange}
            placeholder="Area, Landmark (optional)"
          />

          {/* City + State (auto-filled) */}
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="City / District"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="Auto-filled via PIN"
              required
              error={errors.city}
            />
            <Input
              label="State"
              name="state"
              value={form.state}
              onChange={handleChange}
              placeholder="Auto-filled via PIN"
              required
              error={errors.state}
            />
          </div>

          {/* Address type */}
          <div className="w-full">
            <label className="block text-sm font-sans font-medium text-charcoal mb-1.5">Address Type</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="w-full border border-border rounded-lg px-4 py-3 font-sans text-base text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent transition-shadow duration-200"
            >
              <option value="HOME">Home</option>
              <option value="OFFICE">Office</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
        </div>
      )}

      <Button
        variant="primary"
        size="lg"
        onClick={handleContinue}
        loading={loading}
        className="w-full mt-2"
        disabled={loading}
      >
        Continue to Payment
      </Button>
    </div>
  );
}
