'use client';

import { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { MapPin, Plus, Edit, Trash2, Home, Briefcase, Check, X } from 'lucide-react';
import { AccountSidebar } from '@/components/account/AccountSidebar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';

interface Address {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  type: 'HOME' | 'WORK' | 'OTHER';
  isDefault: boolean;
}

const emptyAddress: Omit<Address, 'id'> = {
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  type: 'HOME',
  isDefault: false,
};

function AddressTypeIcon({ type }: { type: string }) {
  switch (type) {
    case 'HOME': return <Home size={15} />;
    case 'WORK': return <Briefcase size={15} />;
    default: return <MapPin size={15} />;
  }
}

export default function AddressesPage() {
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(emptyAddress);

  useEffect(() => { fetchAddresses(); }, []);

  const fetchAddresses = async () => {
    try {
      const token = Cookies.get('accessToken');
      if (!token) { router.push('/auth/login'); return; }
      const res = await fetch('/api/v1/users/addresses', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setAddresses(data.addresses || []);
    } catch (error) {
      console.error('Error fetching addresses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = Cookies.get('accessToken');
      const url = editingAddress
        ? `/api/v1/users/addresses/${editingAddress.id}`
        : '/api/v1/users/addresses';
      const res = await fetch(url, {
        method: editingAddress ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        await fetchAddresses();
        closeForm();
      }
    } catch (error) {
      console.error('Error saving address:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (address: Address) => {
    setEditingAddress(address);
    setFormData({
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2 || '',
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
      type: address.type,
      isDefault: address.isDefault,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this address?')) return;
    try {
      const token = Cookies.get('accessToken');
      const res = await fetch(`/api/v1/users/addresses/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setAddresses(addresses.filter((a) => a.id !== id));
    } catch (error) {
      console.error('Error deleting address:', error);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      const token = Cookies.get('accessToken');
      await fetch(`/api/v1/users/addresses/${id}/default`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchAddresses();
    } catch (error) {
      console.error('Error setting default address:', error);
    }
  };

  const openAddForm = () => {
    setEditingAddress(null);
    setFormData(emptyAddress);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingAddress(null);
    setFormData(emptyAddress);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-gold border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex gap-8 items-start">
          <AccountSidebar />

          <main className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="font-serif text-2xl text-charcoal font-semibold">My Addresses</h1>
                <p className="text-stone text-sm mt-1">Manage your delivery addresses</p>
              </div>
              <Button onClick={openAddForm} size="sm">
                <Plus size={15} />
                Add Address
              </Button>
            </div>

            {/* Address Form Modal */}
            {showForm && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-card max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-xl">
                  <div className="flex items-center justify-between p-6 border-b border-border">
                    <h2 className="font-serif text-lg font-semibold text-charcoal">
                      {editingAddress ? 'Edit Address' : 'Add New Address'}
                    </h2>
                    <button onClick={closeForm} className="text-muted hover:text-stone transition-colors">
                      <X size={20} />
                    </button>
                  </div>
                  <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="Full Name"
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      />
                      <Input
                        label="Phone"
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                    <Input
                      label="Address Line 1"
                      required
                      value={formData.line1}
                      onChange={(e) => setFormData({ ...formData, line1: e.target.value })}
                      placeholder="House/Flat No., Building Name"
                    />
                    <Input
                      label="Address Line 2"
                      value={formData.line2}
                      onChange={(e) => setFormData({ ...formData, line2: e.target.value })}
                      placeholder="Street, Area, Landmark"
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="City"
                        required
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      />
                      <Input
                        label="State"
                        required
                        value={formData.state}
                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="PIN Code"
                        required
                        pattern="[0-9]{6}"
                        value={formData.postalCode}
                        onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                      />
                      <div>
                        <label className="block text-sm font-sans font-medium text-charcoal mb-1.5">Address Type</label>
                        <select
                          value={formData.type}
                          onChange={(e) => setFormData({ ...formData, type: e.target.value as Address['type'] })}
                          className="w-full border border-border rounded-lg px-4 py-3 font-sans text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
                        >
                          <option value="HOME">Home</option>
                          <option value="WORK">Work</option>
                          <option value="OTHER">Other</option>
                        </select>
                      </div>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isDefault}
                        onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                        className="w-4 h-4 accent-gold rounded"
                      />
                      <span className="font-sans text-sm text-charcoal">Set as default address</span>
                    </label>
                    <div className="flex gap-3 pt-2">
                      <Button type="button" variant="secondary" className="flex-1" onClick={closeForm}>
                        Cancel
                      </Button>
                      <Button type="submit" loading={saving} className="flex-1">
                        Save Address
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Empty State */}
            {addresses.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin size={32} className="text-gold" />
                </div>
                <h2 className="font-serif text-lg font-semibold text-charcoal mb-2">No addresses saved</h2>
                <p className="text-stone text-sm mb-5">Add an address to speed up checkout</p>
                <Button onClick={openAddForm}>
                  <Plus size={15} />
                  Add Your First Address
                </Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {addresses.map((address) => (
                  <Card
                    key={address.id}
                    className={`p-6 ${address.isDefault ? 'border-gold/40 shadow-sm' : ''}`}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 bg-gold/10 rounded-lg flex items-center justify-center shrink-0">
                          <span className="text-gold-dark">
                            <AddressTypeIcon type={address.type} />
                          </span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="font-sans font-semibold text-charcoal">{address.fullName}</span>
                            <Badge variant="muted">{address.type}</Badge>
                            {address.isDefault && (
                              <Badge variant="gold">
                                <Check size={10} className="mr-0.5" />
                                Default
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-stone">{address.line1}</p>
                          {address.line2 && <p className="text-sm text-stone">{address.line2}</p>}
                          <p className="text-sm text-stone">
                            {address.city}, {address.state} – {address.postalCode}
                          </p>
                          <p className="text-sm text-stone mt-1">Phone: {address.phone}</p>
                        </div>
                      </div>

                      <div className="flex gap-1 shrink-0">
                        <button
                          onClick={() => handleEdit(address)}
                          className="p-2 text-muted hover:text-forest hover:bg-forest/10 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(address.id)}
                          className="p-2 text-muted hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    {!address.isDefault && (
                      <button
                        onClick={() => handleSetDefault(address.id)}
                        className="mt-3 text-xs text-gold-dark hover:underline font-sans"
                      >
                        Set as default
                      </button>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
