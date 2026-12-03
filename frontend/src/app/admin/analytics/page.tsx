'use client';

import React, { useState, useEffect } from 'react';
import {
  TrendingUp, TrendingDown, ShoppingCart, Users, BarChart2, Package2
} from 'lucide-react';

interface SalesData {
  date: string;
  revenue: number;
  orders: number;
}

interface TopProduct {
  id: string;
  name: string;
  sku: string;
  image: string | null;
  totalSold: number;
  revenue: number;
}

interface CategoryStats {
  id: string;
  name: string;
  productCount: number;
  revenue: number;
  percentage: number;
}

interface OverviewStats {
  totalRevenue: number;
  revenueGrowth: number;
  totalOrders: number;
  ordersGrowth: number;
  averageOrderValue: number;
  aovGrowth: number;
  newCustomers: number;
  customerGrowth: number;
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [salesData, setSalesData] = useState<SalesData[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategoryStats[]>([]);

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');

      const [overviewRes, salesRes, productsRes, categoriesRes] = await Promise.all([
        fetch(`/api/v1/admin/analytics/overview?period=${period}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`/api/v1/admin/analytics/sales?period=${period}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`/api/v1/admin/analytics/top-products?period=${period}&limit=10`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`/api/v1/admin/analytics/categories?period=${period}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (overviewRes.ok) {
        const data = await overviewRes.json();
        setOverview(data.data);
      }
      if (salesRes.ok) {
        const data = await salesRes.json();
        setSalesData(data.data || []);
      }
      if (productsRes.ok) {
        const data = await productsRes.json();
        setTopProducts(data.data || []);
      }
      if (categoriesRes.ok) {
        const data = await categoriesRes.json();
        setCategoryStats(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  const formatFullCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  };

  const maxRevenue = Math.max(...salesData.map(d => d.revenue), 1);

  const categoryColors = [
    'bg-zinc-900', 'bg-indigo-500', 'bg-stone', 'bg-charcoal/60',
    'bg-zinc-900/60', 'bg-indigo-500/70', 'bg-stone/70', 'bg-charcoal/40'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-charcoal">Analytics</h1>
          <p className="font-sans text-stone mt-1">Track your store performance</p>
        </div>
        <div className="flex items-center gap-1 bg-white border border-border rounded-lg p-1">
          {[
            { value: '7d', label: '7D' },
            { value: '30d', label: '30D' },
            { value: '90d', label: '90D' },
            { value: '1y', label: '1Y' }
          ].map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setPeriod(value as typeof period)}
              className={`px-4 py-2 rounded-lg font-sans text-sm font-medium transition-colors ${
                period === value
                  ? 'bg-zinc-900 text-white'
                  : 'text-stone hover:bg-zinc-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-300"></div>
        </div>
      ) : (
        <>
          {/* Overview Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Revenue', value: overview ? formatCurrency(overview.totalRevenue) : '₹0', growth: overview?.revenueGrowth ?? 0, icon: '₹' },
              { label: 'Total Orders', value: overview?.totalOrders ?? 0, growth: overview?.ordersGrowth ?? 0, icon: ShoppingCart },
              { label: 'Avg Order Value', value: overview ? formatCurrency(overview.averageOrderValue) : '₹0', growth: overview?.aovGrowth ?? 0, icon: BarChart2 },
              { label: 'New Customers', value: overview?.newCustomers ?? 0, growth: overview?.customerGrowth ?? 0, icon: Users },
            ].map(({ label, value, growth, icon: Icon }) => (
              <div key={label} className="bg-white border border-border rounded-card p-6">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-zinc-50 rounded-lg">
                    {typeof Icon === 'string' ? (
                      <span className="font-serif text-lg font-bold text-zinc-800">{Icon}</span>
                    ) : (
                      <Icon className="w-6 h-6 text-zinc-800" />
                    )}
                  </div>
                  <div className={`flex items-center gap-1 font-sans text-sm ${growth >= 0 ? 'text-zinc-800' : 'text-destructive'}`}>
                    {growth >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    {Math.abs(growth).toFixed(1)}%
                  </div>
                </div>
                <p className="font-serif text-3xl font-bold text-charcoal mt-4">{value}</p>
                <p className="font-sans text-sm text-stone mt-1">{label}</p>
              </div>
            ))}
          </div>

          {/* Sales Chart */}
          <div className="bg-white border border-border rounded-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-lg font-bold text-charcoal">Revenue Overview</h2>
              <div className="flex items-center gap-2 font-sans text-sm text-stone">
                <span className="w-3 h-3 bg-zinc-900 rounded-full inline-block"></span>
                Revenue
              </div>
            </div>

            {salesData.length === 0 ? (
              <div className="h-64 flex items-center justify-center font-sans text-stone">
                No sales data available for this period
              </div>
            ) : (
              <div className="h-64 relative">
                <div className="absolute left-0 top-0 bottom-8 w-16 flex flex-col justify-between font-sans text-xs text-stone">
                  <span>{formatCurrency(maxRevenue)}</span>
                  <span>{formatCurrency(maxRevenue * 0.75)}</span>
                  <span>{formatCurrency(maxRevenue * 0.5)}</span>
                  <span>{formatCurrency(maxRevenue * 0.25)}</span>
                  <span>₹0</span>
                </div>

                <div className="ml-16 h-full flex items-end gap-1">
                  {salesData.map((data, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center group">
                      <div className="relative w-full flex justify-center mb-2">
                        <div
                          className="w-full max-w-8 bg-zinc-900/80 hover:bg-zinc-900 rounded-t-sm transition-all cursor-pointer"
                          style={{
                            height: `${(data.revenue / maxRevenue) * 200}px`,
                            minHeight: data.revenue > 0 ? '4px' : '0'
                          }}
                        >
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                            <div className="bg-charcoal text-white font-sans text-xs rounded-lg py-2 px-3 whitespace-nowrap">
                              <p className="font-semibold">{formatFullCurrency(data.revenue)}</p>
                              <p className="text-white/70">{data.orders} orders</p>
                              <p className="text-white/70">{formatDate(data.date)}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      {(salesData.length <= 14 || index % Math.ceil(salesData.length / 7) === 0) && (
                        <span className="font-sans text-xs text-stone truncate w-full text-center">
                          {formatDate(data.date)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Two Column Layout */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Top Products */}
            <div className="bg-white border border-border rounded-card p-6">
              <h2 className="font-serif text-lg font-bold text-charcoal mb-4">Top Selling Products</h2>

              {topProducts.length === 0 ? (
                <div className="py-8 text-center font-sans text-stone">
                  <Package2 className="w-10 h-10 mx-auto mb-2 text-muted" />
                  No sales data available
                </div>
              ) : (
                <div className="space-y-4">
                  {topProducts.map((product, index) => (
                    <div key={product.id} className="flex items-center gap-4">
                      <span className="w-6 h-6 bg-zinc-50 border border-border rounded-full flex items-center justify-center font-sans text-sm font-medium text-stone">
                        {index + 1}
                      </span>
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-zinc-50 border border-border rounded-lg flex items-center justify-center">
                          <Package2 className="w-5 h-5 text-stone" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-sans font-medium text-charcoal truncate">{product.name}</p>
                        <p className="font-sans text-sm text-stone">{product.totalSold} sold</p>
                      </div>
                      <p className="font-sans font-semibold text-charcoal">
                        {formatCurrency(product.revenue)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Category Breakdown */}
            <div className="bg-white border border-border rounded-card p-6">
              <h2 className="font-serif text-lg font-bold text-charcoal mb-4">Sales by Category</h2>

              {categoryStats.length === 0 ? (
                <div className="py-8 text-center font-sans text-stone">
                  <BarChart2 className="w-10 h-10 mx-auto mb-2 text-muted" />
                  No category data available
                </div>
              ) : (
                <div className="space-y-4">
                  {categoryStats.map((category, index) => (
                    <div key={category.id}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className={`w-3 h-3 ${categoryColors[index % categoryColors.length]} rounded-full`}></span>
                          <span className="font-sans font-medium text-charcoal">{category.name}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-sans font-semibold text-charcoal">
                            {formatCurrency(category.revenue)}
                          </span>
                          <span className="font-sans text-sm text-stone ml-2">
                            ({category.percentage.toFixed(1)}%)
                          </span>
                        </div>
                      </div>
                      <div className="h-2 bg-zinc-50 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${categoryColors[index % categoryColors.length]} rounded-full transition-all duration-500`}
                          style={{ width: `${category.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Daily Performance Table */}
          <div className="bg-white border border-border rounded-card p-6">
            <h2 className="font-serif text-lg font-bold text-charcoal mb-4">Daily Performance</h2>

            {salesData.length === 0 ? (
              <div className="py-8 text-center font-sans text-stone">
                No performance data available
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-sans text-xs font-semibold text-stone uppercase">Date</th>
                      <th className="text-right py-3 px-4 font-sans text-xs font-semibold text-stone uppercase">Orders</th>
                      <th className="text-right py-3 px-4 font-sans text-xs font-semibold text-stone uppercase">Revenue</th>
                      <th className="text-right py-3 px-4 font-sans text-xs font-semibold text-stone uppercase">Avg Order</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {salesData.slice(-10).reverse().map((data, index) => (
                      <tr key={index} className="hover:bg-zinc-50/50 transition-colors">
                        <td className="py-3 px-4 font-sans text-sm text-charcoal">
                          {new Date(data.date).toLocaleDateString('en-IN', {
                            weekday: 'short', month: 'short', day: 'numeric'
                          })}
                        </td>
                        <td className="py-3 px-4 font-sans text-sm text-charcoal text-right">{data.orders}</td>
                        <td className="py-3 px-4 font-sans text-sm font-medium text-charcoal text-right">
                          {formatFullCurrency(data.revenue)}
                        </td>
                        <td className="py-3 px-4 font-sans text-sm text-stone text-right">
                          {data.orders > 0 ? formatFullCurrency(data.revenue / data.orders) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
