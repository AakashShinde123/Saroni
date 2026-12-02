'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, Search, ChevronDown, ChevronRight, User, ShoppingBag, Heart, LogOut, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const shopLinks = [
  { label: 'All Products', href: '/products' },
  { label: 'Categories', href: '/categories' },
];

const vaidyaLinks = [
  { label: 'Health Consultant', href: '/ai-consultant' },
  { label: 'Skin Wisdom', href: '/skin-diagnosis' },
  { label: 'Face Reading', href: '/face-reading' },
  { label: 'Report Insights', href: '/medical-reports' },
];

function NavSection({ title, links, onClose }: { title: string; links: { label: string; href: string }[]; onClose: () => void }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const pathname = usePathname();

  return (
    <div className="border-b border-border/50">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between w-full px-6 py-3.5 text-forest font-sans font-medium text-[15px]"
      >
        {title}
        <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={18} className="text-stone" />
        </motion.div>
      </button>
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pb-2">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  className={`flex items-center gap-2 px-8 py-2.5 text-sm font-sans transition-colors ${
                    pathname === link.href
                      ? 'text-gold font-medium'
                      : 'text-stone hover:text-forest'
                  }`}
                >
                  <ChevronRight size={14} className="text-gold/50" />
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MobileDrawer({ isOpen, onClose }: MobileDrawerProps) {
  const { isAuthenticated, user, logout } = useAuth();
  const pathname = usePathname();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-charcoal/40 z-[60] lg:hidden"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 bottom-0 w-[85%] max-w-[380px] bg-white z-[70] lg:hidden flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <span className="font-serif text-xl text-forest font-semibold">Menu</span>
              <button
                onClick={onClose}
                className="p-2 -mr-2 text-stone hover:text-forest transition-colors"
              >
                <X size={22} />
              </button>
            </div>

            {/* Search bar */}
            <div className="px-6 py-3 border-b border-border/50">
              <Link
                href="/products?search=true"
                onClick={onClose}
                className="flex items-center gap-3 bg-ivory rounded-lg px-4 py-2.5 text-muted font-sans text-sm"
              >
                <Search size={18} />
                Search products...
              </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto">
              <NavSection title="Shop" links={shopLinks} onClose={onClose} />
              <NavSection title="Healthzen" links={vaidyaLinks} onClose={onClose} />

              <Link
                href="/about"
                onClick={onClose}
                className={`flex items-center px-6 py-3.5 font-sans font-medium text-[15px] border-b border-border/50 transition-colors ${
                  pathname === '/about' ? 'text-gold' : 'text-forest'
                }`}
              >
                Our Story
              </Link>

              {/* Quick links */}
              <div className="mt-2 border-t border-border/50">
                <Link
                  href="/wishlist"
                  onClick={onClose}
                  className="flex items-center gap-3 px-6 py-3 text-forest font-sans text-sm"
                >
                  <Heart size={18} className="text-stone" />
                  Wishlist
                </Link>
                <Link
                  href="/orders"
                  onClick={onClose}
                  className="flex items-center gap-3 px-6 py-3 text-forest font-sans text-sm"
                >
                  <ShoppingBag size={18} className="text-stone" />
                  My Orders
                </Link>
              </div>
            </nav>

            {/* Account section at bottom */}
            <div className="border-t border-border px-6 py-4 bg-ivory/50">
              {isAuthenticated ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-forest/10 flex items-center justify-center">
                      <User size={18} className="text-forest" />
                    </div>
                    <div>
                      <p className="font-sans font-medium text-sm text-charcoal">{user?.firstName || 'User'}</p>
                      <p className="font-sans text-xs text-muted truncate">{user?.email || user?.phone}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href="/account"
                      onClick={onClose}
                      className="flex-1 text-center px-3 py-2 text-sm font-sans font-medium text-forest border border-border rounded-lg hover:bg-ivory transition-colors"
                    >
                      Account
                    </Link>
                    <button
                      onClick={() => { logout(); onClose(); }}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-sans text-destructive hover:bg-destructive/5 rounded-lg transition-colors"
                    >
                      <LogOut size={15} />
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <Link
                    href="/auth/login"
                    onClick={onClose}
                    className="block w-full text-center px-4 py-2.5 text-sm font-sans font-medium text-white bg-forest rounded-lg hover:bg-forest-light transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/auth/signup"
                    onClick={onClose}
                    className="block w-full text-center px-4 py-2.5 text-sm font-sans font-medium text-forest border border-border rounded-lg hover:bg-ivory transition-colors"
                  >
                    Create Account
                  </Link>
                  <Link
                    href="/admin/login"
                    onClick={onClose}
                    className="flex items-center justify-center gap-2 w-full px-4 py-2 text-xs font-sans text-stone hover:text-forest transition-colors"
                  >
                    <Shield size={14} />
                    Admin Login
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
