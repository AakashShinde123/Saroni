'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Warehouse, AlertTriangle, Package, ChevronLeft, ChevronRight, Save
} from 'lucide-react';
import { Button, Badge } from '@/components/ui';

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  stockQuantity: number;
  lowStockThreshold: number;
  price: number;
  category: { name: string } | null;
}

export default function AdminInventoryPage() {
  const [products, setProducts] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editedStock, setEditedStock] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);

  const fetchInventory = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '50',
        ...(filter && { filter }),
        ...(categoryFilter && { category: categoryFilter }),
      });

      const res = await fetch(`/api/v1/admin/inventory?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (data.success) {
        setProducts(data.products);
        setTotalPages(data.pagination.pages);
      }
    } catch (error) {
      console.error('Fetch inventory error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [page, filter, categoryFilter]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleStockChange = (productId: string, value: number) => {
    setEditedStock(prev => ({ ...prev, [productId]: value }));
  };

  const saveChanges = async () => {
    const updates = Object.entries(editedStock).map(([id, stockQuantity]) => ({ id, stockQuantity }));
    if (updates.length === 0) return;

    setSaving(true);
    try {
      const token = localStorage.getItem('adminToken');
      await fetch('/api/v1/admin/inventory/bulk-update', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ updates }),
      });

      setEditedStock({});
      fetchInventory();
    } catch (error) {
      console.error('Save inventory error:', error);
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStockBadge = (stock: number, threshold: number): { variant: 'destructive' | 'gold' | 'forest'; label: string } => {
    if (stock === 0) return { variant: 'destructive', label: 'Out of Stock' };
    if (stock <= threshold) return { variant: 'gold', label: 'Low Stock' };
    return { variant: 'forest', label: 'In Stock' };
  };

  const hasChanges = Object.keys(editedStock).length > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-charcoal">Inventory</h1>
          <p className="font-sans text-stone mt-1">Manage product stock levels</p>
        </div>
        {hasChanges && (
          <Button variant="primary" size="sm" onClick={saveChanges} loading={saving}>
            <Save className="w-5 h-5" />
            {saving ? 'Saving...' : `Save Changes (${Object.keys(editedStock).length})`}
          </Button>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => setFilter('')}
          className={`p-4 rounded-card border text-left transition-all ${
            filter === '' ? 'border-zinc-300 bg-zinc-900/5' : 'border-border bg-white hover:border-zinc-300/30'
          }`}
        >
          <Package className={`w-6 h-6 mb-2 ${filter === '' ? 'text-zinc-800' : 'text-stone'}`} />
          <p className="font-serif text-2xl font-bold text-charcoal">{products.length}</p>
          <p className="font-sans text-sm text-stone">All Products</p>
        </button>
        <button
          onClick={() => setFilter(filter === 'low' ? '' : 'low')}
          className={`p-4 rounded-card border text-left transition-all ${
            filter === 'low' ? 'border-indigo-300 bg-indigo-500/5' : 'border-border bg-white hover:border-indigo-300/30'
          }`}
        >
          <AlertTriangle className={`w-6 h-6 mb-2 ${filter === 'low' ? 'text-indigo-700' : 'text-stone'}`} />
          <p className="font-serif text-2xl font-bold text-charcoal">
            {products.filter(p => p.stockQuantity <= p.lowStockThreshold && p.stockQuantity > 0).length}
          </p>
          <p className="font-sans text-sm text-stone">Low Stock</p>
        </button>
        <button
          onClick={() => setFilter(filter === 'out' ? '' : 'out')}
          className={`p-4 rounded-card border text-left transition-all ${
            filter === 'out' ? 'border-destructive bg-destructive/5' : 'border-border bg-white hover:border-destructive/30'
          }`}
        >
          <Warehouse className={`w-6 h-6 mb-2 ${filter === 'out' ? 'text-destructive' : 'text-stone'}`} />
          <p className="font-serif text-2xl font-bold text-charcoal">
            {products.filter(p => p.stockQuantity === 0).length}
          </p>
          <p className="font-sans text-sm text-stone">Out of Stock</p>
        </button>
      </div>

      {/* Inventory Table */}
      <div className="bg-white border border-border rounded-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-50 border-b border-border">
              <tr>
                <th className="px-4 py-3 text-left font-sans text-sm font-semibold text-stone">Product</th>
                <th className="px-4 py-3 text-left font-sans text-sm font-semibold text-stone">SKU</th>
                <th className="px-4 py-3 text-left font-sans text-sm font-semibold text-stone">Category</th>
                <th className="px-4 py-3 text-left font-sans text-sm font-semibold text-stone">Price</th>
                <th className="px-4 py-3 text-left font-sans text-sm font-semibold text-stone">Status</th>
                <th className="px-4 py-3 text-left font-sans text-sm font-semibold text-stone">Stock</th>
                <th className="px-4 py-3 text-left font-sans text-sm font-semibold text-stone">Threshold</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="px-4 py-4">
                      <div className="h-10 bg-zinc-50 rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <Warehouse className="w-12 h-12 mx-auto mb-4 text-muted" />
                    <p className="font-sans font-medium text-charcoal">No products found</p>
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const badge = getStockBadge(product.stockQuantity, product.lowStockThreshold);
                  const currentStock = editedStock[product.id] ?? product.stockQuantity;
                  const isEdited = editedStock[product.id] !== undefined;

                  return (
                    <tr key={product.id} className={`transition-colors ${isEdited ? 'bg-indigo-500/5' : 'hover:bg-zinc-50/50'}`}>
                      <td className="px-4 py-3">
                        <p className="font-sans font-medium text-charcoal line-clamp-1">{product.name}</p>
                      </td>
                      <td className="px-4 py-3 font-sans text-sm text-stone">{product.sku}</td>
                      <td className="px-4 py-3 font-sans text-sm text-stone">
                        {product.category?.name || '—'}
                      </td>
                      <td className="px-4 py-3 font-sans font-medium text-charcoal">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="0"
                          value={currentStock}
                          onChange={(e) => handleStockChange(product.id, parseInt(e.target.value) || 0)}
                          className={`w-24 px-3 py-1.5 border rounded-lg font-sans text-center font-medium text-charcoal transition-colors ${
                            isEdited
                              ? 'border-indigo-300 bg-indigo-500/5 focus:ring-2 focus:ring-indigo-500'
                              : 'border-border focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
                          }`}
                        />
                      </td>
                      <td className="px-4 py-3 font-sans text-sm text-stone">
                        {product.lowStockThreshold}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-4 py-4 border-t border-border flex items-center justify-between">
            <p className="font-sans text-sm text-stone">Page {page} of {totalPages}</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="p-2 border border-border rounded-lg disabled:opacity-50 hover:bg-zinc-50 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="p-2 border border-border rounded-lg disabled:opacity-50 hover:bg-zinc-50 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Unsaved Changes Warning */}
      {hasChanges && (
        <div className="fixed bottom-4 right-4 bg-white border border-indigo-300/30 rounded-card p-4 shadow-card-hover">
          <p className="font-sans font-medium text-charcoal">
            You have unsaved changes ({Object.keys(editedStock).length} products)
          </p>
          <div className="flex gap-2 mt-2">
            <Button variant="ghost" size="sm" onClick={() => setEditedStock({})}>
              Discard
            </Button>
            <Button variant="primary" size="sm" onClick={saveChanges} loading={saving}>
              {saving ? 'Saving...' : 'Save All'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
