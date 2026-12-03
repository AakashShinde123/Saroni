'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Warehouse,
  Tags,
  RotateCcw,
  Headphones,
  MessageSquare,
  BarChart3,
  Settings,
  ChevronLeft,
  Menu,
  X,
  Image as ImagesIcon,
  Palette,
  Layers,
  Paintbrush,
  Truck,
  Megaphone,
  Video,
  Star,
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  /**
   * Roles allowed to see this item (RBAC groundwork — mirrors the backend
   * rolePermissions map in backend/src/middleware/admin.middleware.js).
   * Omitted => visible to every admin role. MANAGER is the restricted role:
   * it gets dashboard/catalog/sales/design visibility only, matching the
   * backend's MANAGER permission list, so the UI never offers a link the
   * API would reject with 403.
   */
  roles?: string[];
}

interface NavSection {
  label: string;
  items: NavItem[];
}

/**
 * Admin navigation, grouped into sections. Adding a new admin page = add one
 * entry here; give it `roles` to lock it away from MANAGER accounts.
 */
const navSections: NavSection[] = [
  {
    label: 'Overview',
    items: [
      { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
      { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Catalog',
    items: [
      { name: 'Products', href: '/admin/products', icon: Package },
      { name: 'Categories', href: '/admin/categories', icon: Tags },
      { name: 'Inventory', href: '/admin/inventory', icon: Warehouse },
    ],
  },
  {
    label: 'Sales',
    items: [
      { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
      { name: 'Shipments', href: '/admin/shipments', icon: Truck, roles: ['SUPER_ADMIN', 'ADMIN'] },
      { name: 'Returns', href: '/admin/returns', icon: RotateCcw, roles: ['SUPER_ADMIN', 'ADMIN'] },
    ],
  },
  {
    label: 'Marketing',
    items: [
      { name: 'Marketing & Promotions', href: '/admin/promotions', icon: Megaphone, roles: ['SUPER_ADMIN', 'ADMIN'] },
      { name: 'Floating Video Ads', href: '/admin/floating-video', icon: Video, roles: ['SUPER_ADMIN', 'ADMIN'] },
      { name: 'Reviews', href: '/admin/reviews', icon: Star, roles: ['SUPER_ADMIN', 'ADMIN'] },
    ],
  },
  {
    label: 'Content Studio',
    items: [
      { name: 'Asset Library', href: '/admin/design-studio/graphics', icon: ImagesIcon },
      { name: 'Card Designer', href: '/admin/design-studio/product-card', icon: Palette },
      { name: 'Section Graphics', href: '/admin/design-studio/sections', icon: Layers },
      { name: 'Brand Theme', href: '/admin/design-studio/theme', icon: Paintbrush },
    ],
  },
  {
    label: 'Support',
    items: [
      { name: 'Customers', href: '/admin/customers', icon: Users },
      { name: 'Support', href: '/admin/support', icon: Headphones, roles: ['SUPER_ADMIN', 'ADMIN'] },
      { name: 'Chat', href: '/admin/chat', icon: MessageSquare, roles: ['SUPER_ADMIN', 'ADMIN'] },
    ],
  },
  {
    label: 'System',
    items: [
      { name: 'Settings', href: '/admin/settings', icon: Settings, roles: ['SUPER_ADMIN', 'ADMIN'] },
    ],
  },
];

interface AdminSidebarProps {
  user: { name: string; email: string; role: string } | null;
  /** Collapsed state controlled by parent (desktop icon-only mode) */
  collapsed: boolean;
  onToggleCollapse: () => void;
  /** Mobile drawer open state */
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function AdminSidebar({
  user,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === '/admin'
      ? pathname === '/admin'
      : pathname.startsWith(href);

  const sidebarWidth = collapsed ? 'w-16' : 'w-60';

  // RBAC filter: until the user object arrives show everything (no flicker on
  // the login→dashboard transition); once known, hide sections/items the role
  // cannot use. Sections that end up empty are not rendered at all.
  const role = user?.role;
  const visibleSections = navSections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => !item.roles || !role || item.roles.includes(role)
      ),
    }))
    .filter((section) => section.items.length > 0);

  const NavLink = ({ item }: { item: NavItem }) => {
    const active = isActive(item.href);
    return (
      <Link
        href={item.href}
        onClick={onCloseMobile}
        title={collapsed ? item.name : undefined}
        className={`
          relative flex items-center gap-3 rounded-lg text-sm font-medium
          transition-colors duration-150 group
          ${collapsed ? 'px-0 py-3 justify-center' : 'px-4 py-2.5'}
          ${active
            ? 'bg-zinc-800 text-white'
            : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'}
        `}
      >
        {/* Indigo left accent bar */}
        {active && (
          <span
            className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-500 rounded-r-full"
            aria-hidden="true"
          />
        )}

        <item.icon
          className={`flex-shrink-0 w-5 h-5 ${active ? 'text-indigo-400' : 'text-zinc-500 group-hover:text-zinc-200'}`}
        />

        {!collapsed && (
          <span className="truncate">{item.name}</span>
        )}

        {/* Tooltip for collapsed state */}
        {collapsed && (
          <span
            className="
              pointer-events-none absolute left-full ml-3 whitespace-nowrap
              rounded-md bg-zinc-800 px-2 py-1 text-xs text-zinc-100 border border-zinc-700
              opacity-0 group-hover:opacity-100 transition-opacity z-50
            "
          >
            {item.name}
          </span>
        )}
      </Link>
    );
  };

  const SidebarContent = ({ onClose }: { onClose?: () => void }) => (
    <div className={`flex flex-col h-full bg-zinc-900 border-r border-zinc-800 transition-all duration-200 ${sidebarWidth}`}>
      {/* Logo / Brand */}
      <div className={`h-16 flex items-center border-b border-zinc-800 flex-shrink-0 ${collapsed ? 'justify-center px-0' : 'px-5 gap-2'}`}>
        {!collapsed ? (
          <>
            <Link href="/admin" className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center flex-shrink-0">
                <span className="font-serif text-white font-bold text-sm">S</span>
              </div>
              <div className="min-w-0">
                <p className="font-serif text-white font-semibold text-base leading-tight truncate">Saroni</p>
                <p className="text-zinc-500 text-[11px] leading-tight">Admin Panel</p>
              </div>
            </Link>
            {/* Close button — mobile drawer only */}
            {onClose && (
              <button
                onClick={onClose}
                className="ml-auto p-1.5 text-zinc-500 hover:text-white rounded-md"
                aria-label="Close sidebar"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </>
        ) : (
          <Link href="/admin" className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
            <span className="font-serif text-white font-bold text-sm">S</span>
          </Link>
        )}
      </div>

      {/* Navigation — grouped by section */}
      <nav className={`flex-1 overflow-y-auto py-3 ${collapsed ? 'px-2' : 'px-3'}`}>
        {visibleSections.map((section, si) => (
          <div key={section.label} className={si === 0 ? '' : 'mt-4'}>
            {!collapsed && (
              <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500 select-none">
                {section.label}
              </p>
            )}
            {collapsed && si > 0 && <div className="my-3 border-t border-zinc-800" />}
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavLink key={item.href} item={item} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* User info + collapse toggle */}
      <div className="border-t border-zinc-800 flex-shrink-0 px-3 py-3">
        {/* User avatar row */}
        <div className={`flex items-center gap-3 mb-3 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center flex-shrink-0">
            <span className="text-indigo-300 font-semibold text-sm">
              {user?.name?.charAt(0)?.toUpperCase() ?? 'A'}
            </span>
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name ?? 'Admin'}</p>
              <p className="text-zinc-500 text-xs capitalize truncate">
                {user?.role?.toLowerCase() ?? 'admin'}
              </p>
            </div>
          )}
        </div>

        {/* Collapse/expand toggle — desktop only */}
        <button
          onClick={onToggleCollapse}
          className={`
            hidden lg:flex items-center gap-2 w-full rounded-lg px-2 py-1.5
            text-zinc-500 hover:text-white hover:bg-zinc-800/60
            text-xs font-medium transition-colors
            ${collapsed ? 'justify-center' : ''}
          `}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft
            className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${collapsed ? 'rotate-180' : ''}`}
          />
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={`hidden lg:flex flex-col h-screen sticky top-0 flex-shrink-0 ${sidebarWidth} transition-all duration-200`}>
        <SidebarContent />
      </aside>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          {/* Drawer */}
          <aside className="absolute top-0 left-0 h-full w-60 z-50 shadow-xl">
            <SidebarContent onClose={onCloseMobile} />
          </aside>
        </div>
      )}
    </>
  );
}
