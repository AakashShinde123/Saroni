'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Package, Plus, Edit, Trash2, Image, Search, Filter,
  ChevronLeft, ChevronRight, X
} from 'lucide-react';
import { Button, Badge } from '@/components/ui';

interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  mrp: number | null;
  stockQuantity: number;
  isActive: boolean;
  isFeatured: boolean;
  category: { id: string; name: string } | null;
  images: { id: string; url: string; alt: string | null }[];
}

interface Category {
  id: string;
  name: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [imageModalProduct, setImageModalProduct] = useState<Product | null>(null);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        ...(search && { search }),
        ...(categoryFilter && { category: categoryFilter }),
        ...(statusFilter && { status: statusFilter }),
      });

      const res = await fetch(`/api/v1/admin/products?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (data.success) {
        setProducts(data.products);
        setTotalPages(data.pagination.pages);
      }
    } catch (error) {
      console.error('Fetch products error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [page, search, categoryFilter, statusFilter]);

  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/v1/admin/categories', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setCategories(data.categories);
    } catch (error) {
      console.error('Fetch categories error:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/admin/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        fetchProducts();
      }
    } catch (error) {
      console.error('Delete product error:', error);
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedProducts.length === 0) return;
    if (!confirm(`Are you sure you want to ${action} ${selectedProducts.length} products?`)) return;

    try {
      const token = localStorage.getItem('adminToken');
      await fetch('/api/v1/admin/products/bulk-update', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productIds: selectedProducts, action }),
      });

      setSelectedProducts([]);
      fetchProducts();
    } catch (error) {
      console.error('Bulk action error:', error);
    }
  };

  const handleAddImage = async () => {
    if (!imageModalProduct || !newImageUrl.trim()) return;

    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/admin/products/${imageModalProduct.id}/images`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: newImageUrl, alt: imageModalProduct.name }),
      });

      if (res.ok) {
        setNewImageUrl('');
        fetchProducts();
        const updatedRes = await fetch(`/api/v1/admin/products/${imageModalProduct.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await updatedRes.json();
        if (data.success) setImageModalProduct(data.product);
      }
    } catch (error) {
      console.error('Add image error:', error);
    }
  };

  const handleDeleteImage = async (productId: string, imageId: string) => {
    try {
      const token = localStorage.getItem('adminToken');
      await fetch(`/api/v1/admin/products/${productId}/images/${imageId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchProducts();
      if (imageModalProduct) {
        setImageModalProduct({
          ...imageModalProduct,
          images: imageModalProduct.images.filter(img => img.id !== imageId),
        });
      }
    } catch (error) {
      console.error('Delete image error:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const toggleSelectAll = () => {
    if (selectedProducts.length === products.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(products.map(p => p.id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-charcoal">Products</h1>
          <p className="font-sans text-stone mt-1">Manage your product catalog</p>
        </div>
        <Link href="/admin/products/new">
          <Button variant="primary" size="sm">
            <Plus className="w-5 h-5" />
            Add Product
          </Button>
        </Link>
      </div>

      {/* Filters & Search */}
      <div className="bg-white border border-border rounded-card p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone" />
            <input
              type="text"
              placeholder="Search products by name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal placeholder:text-muted"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 border rounded-lg font-sans text-sm transition-colors ${
                showFilters ? 'border-zinc-300 bg-zinc-900/5 text-zinc-800' : 'border-border text-stone hover:bg-zinc-50'
              }`}
            >
              <Filter className="w-5 h-5" />
              Filters
              {(categoryFilter || statusFilter) && (
                <span className="w-2 h-2 bg-zinc-900 rounded-full" />
              )}
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-border flex flex-wrap gap-4">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 font-sans text-charcoal bg-white"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 font-sans text-charcoal bg-white"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            {(categoryFilter || statusFilter) && (
              <button
                onClick={() => { setCategoryFilter(''); setStatusFilter(''); }}
                className="font-sans text-sm text-stone hover:text-charcoal transition-colors"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Bulk Actions */}
      {selectedProducts.length > 0 && (
        <div className="bg-zinc-900/5 border border-zinc-300/20 rounded-lg p-4 flex items-center justify-between">
          <span className="font-sans font-medium text-zinc-800">
            {selectedProducts.length} product(s) selected
          </span>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => handleBulkAction('activate')}>
              Activate
            </Button>
            <Button variant="ghost" size="sm" onClick={() => handleBulkAction('deactivate')}>
              Deactivate
            </Button>
            <Button variant="destructive" size="sm" onClick={() => handleBulkAction('delete')}>
              Delete
            </Button>
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="bg-white border border-border rounded-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-50 border-b border-border">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedProducts.length === products.length && products.length > 0}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-border text-zinc-800 focus:ring-indigo-500"
                  />
                </th>
                <th className="px-4 py-3 text-left text-sm font-sans font-semibold text-stone">Product</th>
                <th className="px-4 py-3 text-left text-sm font-sans font-semibold text-stone">SKU</th>
                <th className="px-4 py-3 text-left text-sm font-sans font-semibold text-stone">Category</th>
                <th className="px-4 py-3 text-left text-sm font-sans font-semibold text-stone">Price</th>
                <th className="px-4 py-3 text-left text-sm font-sans font-semibold text-stone">Stock</th>
                <th className="px-4 py-3 text-left text-sm font-sans font-semibold text-stone">Status</th>
                <th className="px-4 py-3 text-right text-sm font-sans font-semibold text-stone">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={8} className="px-4 py-4">
                      <div className="h-12 bg-zinc-50 rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center">
                    <Package className="w-12 h-12 mx-auto mb-4 text-muted" />
                    <p className="font-sans font-medium text-charcoal">No products found</p>
                    <p className="font-sans text-sm text-stone">Try adjusting your filters or add a new product</p>
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedProducts.includes(product.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedProducts([...selectedProducts, product.id]);
                          } else {
                            setSelectedProducts(selectedProducts.filter(id => id !== product.id));
                          }
                        }}
                        className="w-4 h-4 rounded border-border text-zinc-800 focus:ring-indigo-500"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-zinc-50 rounded-lg overflow-hidden flex-shrink-0">
                          {product.images?.[0]?.url ? (
                            <img
                              src={product.images[0].url}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-6 h-6 text-stone" />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-sans font-medium text-charcoal line-clamp-1">{product.name}</p>
                          {product.isFeatured && (
                            <span className="font-sans text-xs text-indigo-700 font-medium">★ Featured</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-sans text-sm text-stone">{product.sku}</td>
                    <td className="px-4 py-3 font-sans text-sm text-stone">
                      {product.category?.name || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-sans font-medium text-charcoal">{formatCurrency(product.price)}</p>
                        {product.mrp && product.mrp > product.price && (
                          <p className="font-sans text-xs text-stone line-through">{formatCurrency(product.mrp)}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={
                        product.stockQuantity === 0 ? 'destructive'
                          : product.stockQuantity <= 10 ? 'gold'
                          : 'forest'
                      }>
                        {product.stockQuantity}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={product.isActive ? 'forest' : 'muted'}>
                        {product.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setImageModalProduct(product)}
                          className="p-2 text-stone hover:text-zinc-800 hover:bg-zinc-900/5 rounded-lg transition-colors"
                          title="Manage Images"
                        >
                          <Image className="w-4 h-4" />
                        </button>
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="p-2 text-stone hover:text-zinc-800 hover:bg-zinc-900/5 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-stone hover:text-destructive hover:bg-destructive/5 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-4 py-4 border-t border-border flex items-center justify-between">
            <p className="font-sans text-sm text-stone">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="p-2 border border-border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-50 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="p-2 border border-border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-50 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Image Management Modal */}
      {imageModalProduct && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-border rounded-card w-full max-w-2xl max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div>
                <h2 className="font-serif font-semibold text-charcoal">Manage Images</h2>
                <p className="font-sans text-sm text-stone">{imageModalProduct.name}</p>
              </div>
              <button
                onClick={() => setImageModalProduct(null)}
                className="p-2 hover:bg-zinc-50 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-stone" />
              </button>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto max-h-[60vh]">
              <div>
                <h3 className="font-sans font-medium text-charcoal mb-3">Current Images</h3>
                {imageModalProduct.images?.length === 0 ? (
                  <p className="font-sans text-stone text-sm">No images uploaded yet</p>
                ) : (
                  <div className="grid grid-cols-3 gap-4">
                    {imageModalProduct.images?.map((image) => (
                      <div key={image.id} className="relative group">
                        <img
                          src={image.url}
                          alt={image.alt || imageModalProduct.name}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        <button
                          onClick={() => handleDeleteImage(imageModalProduct.id, image.id)}
                          className="absolute top-1 right-1 p-1 bg-destructive text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-sans font-medium text-charcoal mb-3">Add New Image</h3>
                <div className="flex gap-3">
                  <input
                    type="url"
                    placeholder="Enter image URL..."
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    className="flex-1 px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal placeholder:text-muted"
                  />
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleAddImage}
                    disabled={!newImageUrl.trim()}
                  >
                    Add
                  </Button>
                </div>
                <p className="font-sans text-xs text-stone mt-2">
                  Upload your image to Cloudinary, Imgur, or ImgBB first, then paste the URL here.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
