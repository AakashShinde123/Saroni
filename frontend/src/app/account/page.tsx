'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Package, MapPin, Heart, RotateCcw, Headphones, ChevronRight, LogOut, MessageCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const menuItems = [
  { icon: User, label: 'My Profile', href: '/account/profile', desc: 'Edit personal information' },
  { icon: MapPin, label: 'Addresses', href: '/account/addresses', desc: 'Manage delivery addresses' },
  { icon: Package, label: 'My Orders', href: '/orders', desc: 'View order history & tracking' },
  { icon: Heart, label: 'Wishlist', href: '/wishlist', desc: 'Products you saved' },
  { icon: MessageCircle, label: 'AI Consultations', href: '/ai-consultant', desc: 'Your health conversations' },
  { icon: RotateCcw, label: 'Returns', href: '/returns', desc: 'Return & refund requests' },
  { icon: Headphones, label: 'Help & Support', href: '/support', desc: 'Support tickets & help' },
];

export default function AccountPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.push('/auth/login');
  }, [isAuthenticated, isLoading, router]);

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-gold border-t-transparent animate-spin" />
      </div>
    );
  }

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() || 'U'
    : 'U';
  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Welcome!'
    : 'Welcome!';

  return (
    <div className="min-h-screen bg-ivory py-10">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Profile Card */}
        <Card className="p-6 mb-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gold/15 flex items-center justify-center shrink-0">
              <span className="text-gold-dark font-sans font-bold text-2xl">{initials}</span>
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="font-serif text-xl text-charcoal font-semibold truncate">{displayName}</h1>
              <p className="text-sm text-stone truncate">{user?.email || user?.phone || ''}</p>
            </div>
            <Link href="/account/profile">
              <Button variant="secondary" size="sm">Edit Profile</Button>
            </Link>
          </div>
        </Card>

        {/* Menu Items */}
        <Card className="divide-y divide-border overflow-hidden mb-5">
          {menuItems.map(({ icon: Icon, label, href, desc }) => (
            <Link
              key={label}
              href={href}
              className="flex items-center justify-between px-5 py-4 hover:bg-ivory/60 transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-gold/10 rounded-lg flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                  <Icon size={18} className="text-gold-dark" />
                </div>
                <div>
                  <p className="font-sans font-medium text-charcoal">{label}</p>
                  <p className="text-xs text-stone mt-0.5">{desc}</p>
                </div>
              </div>
              <ChevronRight size={18} className="text-muted group-hover:text-stone transition-colors" />
            </Link>
          ))}
        </Card>

        {/* Sign Out */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-4 px-5 py-4 bg-white border border-border rounded-card text-stone hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
        >
          <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
            <LogOut size={18} className="text-red-400" />
          </div>
          <span className="font-sans font-medium">Sign Out</span>
        </button>

      </div>
    </div>
  );
}
