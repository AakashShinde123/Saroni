'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  DollarSign, ShoppingCart, Users, TrendingUp, TrendingDown,
  Package, AlertTriangle, Brain, RefreshCw, ChevronRight,
  Clock, CheckCircle, XCircle, Activity, PackageCheck, Truck,
  UserPlus, BarChart2, Warehouse, MessageSquare,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalCustomers: number;
  pendingOrders: number;
  lowStockProducts: number;
  monthlyRevenue: number;
  lastMonthRevenue: number;
  revenueGrowth: number;
  totalConsultations?: number;
  avgOrderValue?: number;
}

interface RecentOrder {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  user: { name: string; email: string };
  items: { product: { name: string } }[];
}

interface LowStockProduct {
  id: string;
  name: string;
  sku: string;
  stockQuantity: number;
  lowStockThreshold: number;
  category: { name: string };
}

// ── helpers ────────────────────────────────────────────────────────────────

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const orderStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'forest' | 'gold' | 'muted' | 'destructive' | 'success'; label: string }> = {
    DELIVERED:        { variant: 'forest',      label: 'Delivered' },
    CONFIRMED:        { variant: 'forest',      label: 'Confirmed' },
    SHIPPED:          { variant: 'forest',      label: 'Shipped' },
    PROCESSING:       { variant: 'gold',        label: 'Processing' },
    PENDING:          { variant: 'gold',        label: 'Pending' },
    PACKED:           { variant: 'gold',        label: 'Packed' },
    OUT_FOR_DELIVERY: { variant: 'gold',        label: 'Out for Delivery' },
    CANCELLED:        { variant: 'destructive', label: 'Cancelled' },
    RETURNED:         { variant: 'muted',       label: 'Returned' },
    REFUNDED:         { variant: 'muted',       label: 'Refunded' },
  };
  return map[status] ?? { variant: 'muted' as const, label: status.replace(/_/g, ' ') };
};

// ── sub-components ─────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  value,
  trend,
  sub,
  accent = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend?: { pct: number; label: string };
  sub?: React.ReactNode;
  accent?: boolean;
}) {
  const up = (trend?.pct ?? 0) >= 0;
  return (
    <Card
      className={`p-6 shadow-card flex flex-col gap-4 ${accent ? 'bg-zinc-900 border-zinc-300' : 'bg-card'}`}
    >
      <div className="flex items-start justify-between">
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
            accent ? 'bg-white/15' : 'bg-zinc-900/8'
          }`}
        >
          <span className={accent ? 'text-indigo-600-light' : 'text-zinc-800'}>{icon}</span>
        </div>
        {trend && (
          <div
            className={`flex items-center gap-1 text-xs font-sans font-medium px-2 py-1 rounded-full ${
              accent
                ? up
                  ? 'bg-white/15 text-white'
                  : 'bg-red-400/25 text-red-200'
                : up
                ? 'bg-success/10 text-success'
                : 'bg-destructive/10 text-destructive'
            }`}
          >
            {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trend.pct)}%
          </div>
        )}
      </div>

      <div>
        <p
          className={`font-sans text-[32px] font-semibold leading-none ${
            accent ? 'text-white' : 'text-charcoal'
          }`}
        >
          {value}
        </p>
        <p
          className={`mt-1 text-sm font-sans ${
            accent ? 'text-white/65' : 'text-stone'
          }`}
        >
          {label}
        </p>
      </div>

      {sub && (
        <div className={`text-xs font-sans ${accent ? 'text-white/55' : 'text-muted'}`}>
          {sub}
        </div>
      )}
    </Card>
  );
}

// Simple bar-chart placeholder using pure CSS
function RevenueChartPlaceholder({ current, previous }: { current: number; previous: number }) {
  const months = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  // Fake trend ending at current month value
  const max = Math.max(current, previous, 1);
  const bars = [
    previous * 0.62,
    previous * 0.78,
    previous * 0.91,
    previous,
    current * 0.88,
    current,
  ];

  return (
    <div className="flex items-end gap-2 h-28 w-full mt-4">
      {bars.map((val, i) => {
        const pct = Math.round((val / max) * 100);
        const isLast = i === bars.length - 1;
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full flex items-end" style={{ height: '88px' }}>
              <div
                className={`w-full rounded-t-md transition-all duration-500 ${
                  isLast ? 'bg-indigo-500' : 'bg-zinc-900/20'
                }`}
                style={{ height: `${Math.max(pct, 4)}%` }}
              />
            </div>
            <span className="text-[10px] text-muted font-sans">{months[i]}</span>
          </div>
        );
      })}
    </div>
  );
}

// ── main component ─────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [lowStock, setLowStock] = useState<LowStockProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    if (!isLoading) setIsRefreshing(true);
    try {
      const token = localStorage.getItem('adminToken');
      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, ordersRes, stockRes] = await Promise.all([
        fetch('/api/v1/admin/dashboard/stats', { headers }),
        fetch('/api/v1/admin/dashboard/recent-orders', { headers }),
        fetch('/api/v1/admin/dashboard/low-stock', { headers }),
      ]);

      const [statsData, ordersData, stockData] = await Promise.all([
        statsRes.json(),
        ordersRes.json(),
        stockRes.json(),
      ]);

      if (statsData.success) setStats(statsData.stats);
      if (ordersData.success) setRecentOrders(ordersData.orders);
      if (stockData.success) setLowStock(stockData.products);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Dashboard fetch error:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // ── loading skeleton ──────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div className="h-8 w-52 bg-border rounded-lg animate-pulse" />
          <div className="h-10 w-28 bg-border rounded-lg animate-pulse" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-border rounded-card h-40 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-border rounded-card h-96 animate-pulse" />
          <div className="bg-border rounded-card h-96 animate-pulse" />
        </div>
      </div>
    );
  }

  const avgOrderValue =
    stats?.avgOrderValue ??
    ((stats?.totalOrders ?? 0) > 0
      ? (stats?.monthlyRevenue ?? 0) / (stats?.totalOrders ?? 1)
      : 0);

  const revenueGrowth = Number(stats?.revenueGrowth ?? 0);

  // ── render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-8 pb-12">

      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-sans text-heading font-semibold text-charcoal tracking-tight">
            Dashboard
          </h1>
          <p className="text-stone text-sm font-sans mt-0.5">
            Saroni Wellness · admin overview
          </p>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-muted font-sans hidden sm:inline">
              Updated {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={fetchDashboardData}
            disabled={isRefreshing}
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* ── 4 Stat Cards ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Revenue — accented */}
        <StatCard
          accent
          icon={<DollarSign className="w-6 h-6" />}
          label="Monthly Revenue"
          value={formatCurrency(stats?.monthlyRevenue ?? 0)}
          trend={{ pct: revenueGrowth, label: 'vs last month' }}
          sub={`Last month: ${formatCurrency(stats?.lastMonthRevenue ?? 0)}`}
        />

        {/* Orders */}
        <StatCard
          icon={<ShoppingCart className="w-6 h-6" />}
          label="Total Orders"
          value={(stats?.totalOrders ?? 0).toLocaleString('en-IN')}
          sub={
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {stats?.pendingOrders ?? 0} pending
            </span>
          }
        />

        {/* Customers */}
        <StatCard
          icon={<Users className="w-6 h-6" />}
          label="Customers"
          value={(stats?.totalCustomers ?? 0).toLocaleString('en-IN')}
          sub={
            <span className="flex items-center gap-1">
              <UserPlus className="w-3 h-3" />
              All-time registrations
            </span>
          }
        />

        {/* Avg Order Value */}
        <StatCard
          icon={<BarChart2 className="w-6 h-6" />}
          label="Avg Order Value"
          value={formatCurrency(avgOrderValue)}
          sub={
            <span className="flex items-center gap-1">
              <Package className="w-3 h-3" />
              {stats?.totalProducts ?? 0} products listed
            </span>
          }
        />
      </div>

      {/* ── Revenue Chart + AI Vaidya ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue chart placeholder */}
        <Card className="lg:col-span-2 p-6 shadow-card">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-sans font-semibold text-charcoal">Revenue Trend</h2>
              <p className="text-xs text-stone font-sans mt-0.5">Last 6 months · INR</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-sans text-stone">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-indigo-500 inline-block" />
                This month
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-zinc-900/20 inline-block" />
                Previous
              </span>
            </div>
          </div>

          <RevenueChartPlaceholder
            current={stats?.monthlyRevenue ?? 0}
            previous={stats?.lastMonthRevenue ?? 0}
          />

          <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
            <div>
              <p className="text-[11px] text-muted font-sans uppercase tracking-wider">Current month</p>
              <p className="font-sans font-semibold text-charcoal">
                {formatCurrency(stats?.monthlyRevenue ?? 0)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-muted font-sans uppercase tracking-wider">Growth</p>
              <p
                className={`font-sans font-semibold ${
                  revenueGrowth >= 0 ? 'text-success' : 'text-destructive'
                }`}
              >
                {revenueGrowth >= 0 ? '+' : ''}
                {revenueGrowth}%
              </p>
            </div>
          </div>
        </Card>

        {/* AI Vaidya engagement */}
        <Card className="p-6 shadow-card flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center">
              <Brain className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="font-sans font-semibold text-charcoal">Zen AI</h2>
              <p className="text-xs text-stone font-sans">Wellness consultation engine</p>
            </div>
          </div>

          <div className="bg-zinc-50 rounded-xl p-4 text-center">
            <p className="font-sans text-[40px] font-semibold text-charcoal leading-none">
              {(stats?.totalConsultations ?? 0).toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-stone font-sans mt-1">Total consultations</p>
          </div>

          <ul className="space-y-2 text-sm font-sans text-stone">
            <li className="flex items-center justify-between">
              <span>Skin Diagnosis</span>
              <Badge variant="gold">Active</Badge>
            </li>
            <li className="flex items-center justify-between">
              <span>Medical Reports</span>
              <Badge variant="gold">Active</Badge>
            </li>
            <li className="flex items-center justify-between">
              <span>Face Reading</span>
              <Badge variant="gold">Active</Badge>
            </li>
          </ul>

          <Link
            href="/admin/analytics"
            className="mt-auto flex items-center justify-center gap-1.5 text-xs font-sans text-zinc-800 hover:text-indigo-600 transition-colors"
          >
            View AI analytics <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </Card>
      </div>

      {/* ── Recent Orders + Low Stock ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent Orders table */}
        <Card className="lg:col-span-2 shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <div>
              <h2 className="font-sans font-semibold text-charcoal">Recent Orders</h2>
              <p className="text-xs text-stone font-sans mt-0.5">Latest customer purchases</p>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs text-zinc-800 hover:text-indigo-600 font-sans font-medium flex items-center gap-1 transition-colors"
            >
              View all <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="p-12 text-center">
              <ShoppingCart className="w-10 h-10 mx-auto mb-3 text-border" />
              <p className="text-stone font-sans font-medium">No orders yet</p>
              <p className="text-xs text-muted font-sans mt-1">
                Orders will appear here when customers place them
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/60">
              {recentOrders.slice(0, 8).map(order => {
                const { variant, label } = orderStatusBadge(order.status);
                return (
                  <Link
                    key={order.id}
                    href={`/admin/orders/${order.id}`}
                    className="flex items-center justify-between px-6 py-3.5 hover:bg-zinc-50 transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-zinc-900/8 flex items-center justify-center shrink-0">
                        <ShoppingCart className="w-4 h-4 text-zinc-800" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-sans font-semibold text-sm text-charcoal">
                            #{order.orderNumber}
                          </span>
                          <Badge variant={variant}>{label}</Badge>
                        </div>
                        <p className="text-xs text-stone font-sans mt-0.5 truncate">
                          {order.user?.name || order.user?.email || 'Guest'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-4">
                      <p className="font-sans font-semibold text-sm text-charcoal">
                        {formatCurrency(order.total)}
                      </p>
                      <p className="text-[11px] text-muted font-sans mt-0.5">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </Card>

        {/* Low Stock Alerts */}
        <Card className="shadow-card overflow-hidden border-amber-300/60">
          <div className="px-6 py-4 border-b border-amber-200/60 bg-amber-50/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <div>
                <h2 className="font-sans font-semibold text-charcoal">Low Stock</h2>
                <p className="text-xs text-stone font-sans mt-0.5">Items below threshold</p>
              </div>
            </div>
            <Link
              href="/admin/inventory"
              className="text-xs text-zinc-800 hover:text-indigo-600 font-sans font-medium flex items-center gap-1 transition-colors"
            >
              Manage <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="max-h-[400px] overflow-y-auto divide-y divide-border/60">
            {lowStock.length === 0 ? (
              <div className="p-10 text-center">
                <CheckCircle className="w-10 h-10 mx-auto mb-3 text-success/40" />
                <p className="text-stone font-sans font-medium">All stocked up!</p>
                <p className="text-xs text-muted font-sans mt-1">No items running low</p>
              </div>
            ) : (
              lowStock.map(product => (
                <Link
                  key={product.id}
                  href="/admin/inventory"
                  className="flex items-center justify-between px-5 py-3 hover:bg-amber-50/40 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-sans font-medium text-charcoal truncate">
                      {product.name}
                    </p>
                    <p className="text-[11px] text-muted font-sans mt-0.5">{product.sku}</p>
                  </div>
                  <div
                    className={`ml-3 shrink-0 px-2.5 py-1 rounded-lg text-sm font-sans font-semibold flex items-center gap-1 ${
                      product.stockQuantity === 0
                        ? 'bg-destructive/10 text-destructive'
                        : product.stockQuantity <= 5
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-indigo-500/10 text-indigo-700'
                    }`}
                  >
                    {product.stockQuantity === 0 ? (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        Out
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {product.stockQuantity}
                      </>
                    )}
                  </div>
                </Link>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* ── Quick Actions ─────────────────────────────────────────────── */}
      <div>
        <h2 className="font-sans font-semibold text-charcoal mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {[
            { href: '/admin/products/new', icon: <Package className="w-5 h-5" />, label: 'Add Product', sub: 'New listing', color: 'text-zinc-800 bg-zinc-900/8 group-hover:bg-zinc-900/15' },
            { href: '/admin/orders',       icon: <ShoppingCart className="w-5 h-5" />, label: 'Orders',   sub: 'Process orders', color: 'text-indigo-600 bg-indigo-500/8 group-hover:bg-indigo-500/15' },
            { href: '/admin/inventory',    icon: <Warehouse className="w-5 h-5" />,    label: 'Inventory', sub: 'Manage stock',  color: 'text-zinc-800 bg-zinc-900/8 group-hover:bg-zinc-900/15' },
            { href: '/admin/analytics',    icon: <TrendingUp className="w-5 h-5" />,   label: 'Analytics', sub: 'View reports',  color: 'text-indigo-600 bg-indigo-500/8 group-hover:bg-indigo-500/15' },
            { href: '/admin/chat',         icon: <MessageSquare className="w-5 h-5" />,label: 'Support', sub: 'Chat messages',  color: 'text-zinc-800 bg-zinc-900/8 group-hover:bg-zinc-900/15' },
          ].map(({ href, icon, label, sub, color }) => (
            <Link
              key={href}
              href={href}
              className="group bg-card border border-border rounded-card p-4 hover:border-zinc-300/30 hover:shadow-soft transition-all"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-colors ${color}`}>
                {icon}
              </div>
              <p className="font-sans font-medium text-sm text-charcoal group-hover:text-zinc-800 transition-colors">
                {label}
              </p>
              <p className="font-sans text-xs text-muted mt-0.5">{sub}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
