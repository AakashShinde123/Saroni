'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Bell,
  Search,
  Menu,
  ShoppingCart,
  AlertTriangle,
  UserPlus,
  ChevronDown,
  LogOut,
  Settings,
} from 'lucide-react';
import AdminSidebar from '@/components/layout/AdminSidebar';

/* ------------------------------------------------------------------ */
/*  Types                                                               */
/* ------------------------------------------------------------------ */

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'stock' | 'customer' | 'system';
  read: boolean;
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */

const formatTime = (timestamp: string) => {
  const diff = Date.now() - new Date(timestamp).getTime();
  if (diff < 60_000)    return 'Just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return new Date(timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
};

const notifIconClass = (type: string) => {
  switch (type) {
    case 'order':    return 'bg-blue-100 text-blue-600';
    case 'stock':    return 'bg-amber-100 text-amber-600';
    case 'customer': return 'bg-slate-100 text-slate-600';
    default:         return 'bg-gray-100 text-gray-600';
  }
};

const NotifIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'order':    return <ShoppingCart className="w-4 h-4" />;
    case 'stock':    return <AlertTriangle className="w-4 h-4" />;
    case 'customer': return <UserPlus className="w-4 h-4" />;
    default:         return <Bell className="w-4 h-4" />;
  }
};

/** Derive a page label from the current pathname for breadcrumbs. */
const getBreadcrumb = (pathname: string) => {
  const segments = pathname.split('/').filter(Boolean); // ['admin', 'products', ...]
  if (segments.length <= 1) return 'Dashboard';
  const last = segments[segments.length - 1];
  return last.charAt(0).toUpperCase() + last.slice(1).replace(/-/g, ' ');
};

/* ------------------------------------------------------------------ */
/*  SAMPLE NOTIFICATIONS (replace with API data as needed)             */
/* ------------------------------------------------------------------ */

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    title: 'New Order Received',
    message: 'Order #WEL-2024-001235 placed by Rahul Sharma',
    type: 'order',
    read: false,
    createdAt: new Date(Date.now() - 5 * 60_000).toISOString(),
  },
  {
    id: '2',
    title: 'Low Stock Alert',
    message: 'Ashwagandha Capsules is running low (5 left)',
    type: 'stock',
    read: false,
    createdAt: new Date(Date.now() - 30 * 60_000).toISOString(),
  },
  {
    id: '3',
    title: 'New Customer Registered',
    message: 'Priya Patel joined as a new customer',
    type: 'customer',
    read: true,
    createdAt: new Date(Date.now() - 2 * 3_600_000).toISOString(),
  },
];

/* ------------------------------------------------------------------ */
/*  Layout                                                              */
/* ------------------------------------------------------------------ */

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();

  const [user,              setUser]              = useState<AdminUser | null>(null);
  const [isLoading,         setIsLoading]         = useState(true);
  const [sidebarCollapsed,  setSidebarCollapsed]  = useState(false);
  const [mobileOpen,        setMobileOpen]        = useState(false);
  const [userMenuOpen,      setUserMenuOpen]      = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications,     setNotifications]     = useState<Notification[]>(INITIAL_NOTIFICATIONS);

  const isAuthPage =
    pathname === '/admin/login' ||
    pathname === '/admin/forgot-password' ||
    pathname === '/admin/reset-password';

  /* ---- Auth check ---- */
  useEffect(() => {
    if (isAuthPage) { setIsLoading(false); return; }

    const token    = localStorage.getItem('adminToken');
    const userData = localStorage.getItem('adminUser');

    if (!token) { router.push('/admin/login'); return; }

    if (userData) {
      try { setUser(JSON.parse(userData)); } catch { localStorage.removeItem('adminUser'); }
    }

    verifyAuth(token);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const verifyAuth = async (token: string) => {
    try {
      const res = await fetch('/api/v1/admin/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Invalid token');
      const data = await res.json();
      setUser(data.user);
      localStorage.setItem('adminUser', JSON.stringify(data.user));
    } catch {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      router.push('/admin/login');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    router.push('/admin/login');
  };

  const markAllAsRead = () =>
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));

  const markAsRead = (id: string) =>
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));

  const unreadCount = notifications.filter(n => !n.read).length;

  /* ---- Auth pages: render without shell ---- */
  if (isAuthPage) return <>{children}</>;

  /* ---- Loading ---- */
  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-zinc-300 border-t-forest rounded-full animate-spin" />
          <p className="text-stone text-sm font-sans">Loading…</p>
        </div>
      </div>
    );
  }

  /* ---- Shell ---- */
  return (
    <div className="admin-shell flex h-screen bg-zinc-50 overflow-hidden">

      {/* ======================== SIDEBAR ======================== */}
      <AdminSidebar
        user={user}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(c => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {/* ======================== RIGHT PANE ======================== */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

        {/* ---- Top Bar ---- */}
        <header className="h-14 flex-shrink-0 bg-white border-b border-border flex items-center px-4 lg:px-6 gap-4 z-30 sticky top-0">

          {/* Hamburger (mobile) */}
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 -ml-1 text-stone hover:text-charcoal rounded-lg hover:bg-zinc-50 transition-colors"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-[13px] font-sans min-w-0">
            <Link href="/admin" className="text-stone hover:text-zinc-800 transition-colors whitespace-nowrap">
              Admin
            </Link>
            {pathname !== '/admin' && (
              <>
                <span className="text-muted">/</span>
                <span className="text-charcoal font-medium truncate">
                  {getBreadcrumb(pathname)}
                </span>
              </>
            )}
          </nav>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Search */}
          <div className="hidden sm:flex items-center gap-2 bg-zinc-50 border border-border rounded-lg px-3 py-1.5 w-52 focus-within:border-zinc-300 transition-colors">
            <Search className="w-4 h-4 text-muted flex-shrink-0" />
            <input
              type="text"
              placeholder="Search…"
              className="bg-transparent border-none outline-none text-sm text-charcoal placeholder:text-muted w-full"
            />
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => { setNotificationsOpen(o => !o); setUserMenuOpen(false); }}
              className="relative p-2 text-stone hover:text-charcoal rounded-lg hover:bg-zinc-50 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-destructive text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                  {unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setNotificationsOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-card-hover border border-border z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                    <h3 className="font-semibold text-charcoal text-sm">Notifications</h3>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-xs text-zinc-800 hover:text-indigo-600 font-medium transition-colors"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-border">
                    {notifications.length === 0 ? (
                      <div className="py-10 text-center">
                        <Bell className="w-8 h-8 mx-auto mb-2 text-muted" />
                        <p className="text-stone text-sm">No notifications</p>
                      </div>
                    ) : (
                      notifications.map(n => (
                        <button
                          key={n.id}
                          onClick={() => markAsRead(n.id)}
                          className={`w-full px-4 py-3 flex items-start gap-3 text-left hover:bg-zinc-50 transition-colors ${!n.read ? 'bg-zinc-900/5' : ''}`}
                        >
                          <div className={`p-1.5 rounded-lg flex-shrink-0 ${notifIconClass(n.type)}`}>
                            <NotifIcon type={n.type} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-medium text-charcoal text-xs truncate">{n.title}</p>
                              {!n.read && (
                                <span className="w-1.5 h-1.5 bg-zinc-900 rounded-full flex-shrink-0" />
                              )}
                            </div>
                            <p className="text-stone text-xs mt-0.5 line-clamp-2">{n.message}</p>
                            <p className="text-muted text-[11px] mt-1">{formatTime(n.createdAt)}</p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>

                  <div className="px-4 py-2.5 border-t border-border bg-zinc-50">
                    <Link
                      href="/admin/notifications"
                      onClick={() => setNotificationsOpen(false)}
                      className="block text-center text-xs text-zinc-800 hover:text-indigo-600 font-medium transition-colors"
                    >
                      View all notifications
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Profile dropdown */}
          <div className="relative">
            <button
              onClick={() => { setUserMenuOpen(o => !o); setNotificationsOpen(false); }}
              className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-zinc-900/10 border border-zinc-300/20 flex items-center justify-center flex-shrink-0">
                <span className="text-zinc-800 font-semibold text-xs">
                  {user?.name?.charAt(0)?.toUpperCase() ?? 'A'}
                </span>
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-charcoal text-xs font-medium leading-tight">{user?.name ?? 'Admin'}</p>
                <p className="text-muted text-[11px] capitalize leading-tight">{user?.role?.toLowerCase() ?? 'admin'}</p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-muted" />
            </button>

            {userMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setUserMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-card-hover border border-border py-1.5 z-50">
                  <div className="px-4 py-2.5 border-b border-border">
                    <p className="text-charcoal text-sm font-medium truncate">{user?.name}</p>
                    <p className="text-stone text-xs truncate">{user?.email}</p>
                  </div>
                  <Link
                    href="/admin/settings"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-stone hover:text-charcoal hover:bg-zinc-50 transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </Link>
                  <div className="border-t border-border mt-1 pt-1">
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-destructive hover:bg-red-50 w-full transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        {/* ---- Page Content ---- */}
        <main className="flex-1 overflow-y-auto bg-zinc-50">
          <div className="max-w-screen-2xl mx-auto p-4 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
