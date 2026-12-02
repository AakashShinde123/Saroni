'use client';

import { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { User, Mail, Phone, Calendar, Save, Camera } from 'lucide-react';
import { AccountSidebar } from '@/components/account/AccountSidebar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface Profile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  gender?: string;
  avatar?: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = Cookies.get('accessToken');
      if (!token) {
        router.push('/auth/login');
        return;
      }
      const res = await fetch(`/api/v1/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setProfile({
          firstName: data.user.firstName || '',
          lastName: data.user.lastName || '',
          email: data.user.email || '',
          phone: data.user.phone || '',
          dateOfBirth: data.user.dateOfBirth?.split('T')[0] || '',
          gender: data.user.gender || '',
          avatar: data.user.avatar,
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const token = Cookies.get('accessToken');
      const res = await fetch(`/api/v1/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        setMessage({ type: 'error', text: data.error || data.message || 'Failed to update profile' });
      }
    } catch {
      setMessage({ type: 'error', text: 'An error occurred. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const initials = profile.firstName
    ? `${profile.firstName[0]}${profile.lastName?.[0] ?? ''}`.toUpperCase()
    : 'U';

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
            <div className="mb-6">
              <h1 className="font-serif text-2xl text-charcoal font-semibold">My Profile</h1>
              <p className="text-stone text-sm mt-1">Update your personal information</p>
            </div>

            {message.text && (
              <div className={`mb-6 px-4 py-3 rounded-lg text-sm font-sans ${
                message.type === 'success'
                  ? 'bg-success/10 text-success border border-success/20'
                  : 'bg-destructive/10 text-destructive border border-destructive/20'
              }`}>
                {message.text}
              </div>
            )}

            <Card className="p-6">
              {/* Avatar */}
              <div className="flex items-center justify-center mb-8">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gold/15 flex items-center justify-center overflow-hidden">
                    {profile.avatar ? (
                      <img src={profile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-gold-dark font-sans font-bold text-3xl">{initials}</span>
                    )}
                  </div>
                  <button className="absolute bottom-0 right-0 w-8 h-8 bg-gold rounded-full flex items-center justify-center text-white hover:bg-gold-dark transition-colors shadow-sm">
                    <Camera size={15} />
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="First Name"
                    value={profile.firstName}
                    onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                    placeholder="First name"
                  />
                  <Input
                    label="Last Name"
                    value={profile.lastName}
                    onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                    placeholder="Last name"
                  />
                </div>

                <Input
                  label="Email Address"
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  placeholder="your@email.com"
                />

                <div>
                  <Input
                    label="Phone Number"
                    type="tel"
                    value={profile.phone}
                    readOnly
                    className="bg-ivory cursor-not-allowed"
                    placeholder="+91 XXXXX XXXXX"
                  />
                  <p className="text-xs text-stone mt-1.5">Phone number cannot be changed</p>
                </div>

                <Input
                  label="Date of Birth"
                  type="date"
                  value={profile.dateOfBirth}
                  onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })}
                />

                <div>
                  <label className="block text-sm font-sans font-medium text-charcoal mb-2">Gender</label>
                  <div className="flex gap-5">
                    {['Male', 'Female', 'Other'].map((option) => (
                      <label key={option} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="gender"
                          value={option.toLowerCase()}
                          checked={profile.gender === option.toLowerCase()}
                          onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                          className="w-4 h-4 accent-gold"
                        />
                        <span className="font-sans text-sm text-charcoal">{option}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <Button type="submit" loading={saving} className="w-full">
                  <Save size={16} />
                  Save Changes
                </Button>
              </form>
            </Card>
          </main>
        </div>
      </div>
    </div>
  );
}
