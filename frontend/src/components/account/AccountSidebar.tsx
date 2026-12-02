'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, MapPin, Package, Heart, RotateCcw, Headphones, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

const navLinks = [
  { href: '/account/profile', label: 'Profile', icon: User },
  { href: '/account/addresses', label: 'Addresses', icon: MapPin },
  { href: '/orders', label: 'Orders', icon: Package },
  { href: '/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/returns', label: 'Returns', icon: RotateCcw },
  { href: '/support', label: 'Support', icon: Headphones },
];

export function AccountSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() || 'U'
    : 'U';

  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || 'My Account'
    : 'My Account';

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-60 shrink-0">
        <div className="bg-white border border-border rounded-card p-5 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gold/15 flex items-center justify-center shrink-0">
              <span className="text-gold-dark font-sans font-semibold text-lg">{initials}</span>
            </div>
            <div className="min-w-0">
              <p className="font-sans font-semibold text-charcoal truncate">{displayName}</p>
              <p className="text-xs text-stone truncate">{user?.email || user?.phone || ''}</p>
            </div>
          </div>
        </div>

        <nav className="bg-white border border-border rounded-card overflow-hidden">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || pathname.startsWith(href + '/');
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-4 py-3 relative transition-colors duration-150 ${
                  isActive
                    ? 'bg-ivory text-forest font-medium'
                    : 'text-stone hover:bg-ivory/60 hover:text-charcoal'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 inset-y-0 w-1 bg-gold rounded-r-full" />
                )}
                <Icon size={17} className={isActive ? 'text-gold' : 'text-muted'} />
                <span className="font-sans text-sm">{label}</span>
              </Link>
            );
          })}

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-stone hover:bg-red-50 hover:text-red-600 transition-colors duration-150 border-t border-border"
          >
            <LogOut size={17} className="text-muted" />
            <span className="font-sans text-sm">Sign Out</span>
          </button>
        </nav>
      </aside>

      {/* Mobile Horizontal Tab Bar */}
      <div className="md:hidden w-full overflow-x-auto scrollbar-hide mb-6">
        <div className="flex gap-1 bg-white border border-border rounded-xl p-1 min-w-max">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || pathname.startsWith(href + '/');
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-colors duration-150 ${
                  isActive
                    ? 'bg-gold text-white font-medium'
                    : 'text-stone hover:text-charcoal hover:bg-ivory/80'
                }`}
              >
                <Icon size={14} />
                <span className="font-sans text-xs">{label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
