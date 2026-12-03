'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Save, Loader2, Image as ImageIcon
} from 'lucide-react';
import { Button } from '@/components/ui';

interface Category {
  id: string;
  name: string;
}

export default function NewProductPage() {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    sku: '',
    description: '',
    shortDescription: '',
    price: '',
    mrp: '',
    stockQuantity: '0',
    lowStockThreshold: '10',
    isActive: true,
    isFeatured: false,
    isPremium: false,
    hasGold: false,
    categoryId: '',
    ingredients: '',
    benefits: '',
    dosage: '',
    sideEffects: '',
    metaTitle: '',
    metaDescription: '',
    tags: '',
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/v1/admin/categories', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setCategories(data.categories || []);
    } catch (err) {
      console.error('Fetch categories error:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('adminToken');
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        mrp: formData.mrp ? parseFloat(formData.mrp) : null,
        stockQuantity: parseInt(formData.stockQuantity) || 0,
        lowStockThreshold: parseInt(formData.lowStockThreshold) || 10,
        benefits: formData.benefits ? formData.benefits.split(',').map(s => s.trim()).filter(Boolean) : [],
        tags: formData.tags ? formData.tags.split(',').map(s => s.trim()).filter(Boolean) : [],
      };

      const res = await fetch('/api/v1/admin/products', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        router.push(`/admin/products/${data.product.id}`);
      } else {
        setError(data.error || data.message || 'Failed to create product');
      }
    } catch (err) {
      console.error('Create error:', err);
      setError('Failed to create product');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const generateSlug = () => {
    const slug = formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    setFormData(prev => ({ ...prev, slug }));
  };

  const generateSKU = () => {
    const prefix = formData.name.substring(0, 3).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    setFormData(prev => ({ ...prev, sku: `${prefix}-${random}` }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/products"
            className="p-2 hover:bg-zinc-50 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-bold text-charcoal">Add New Product</h1>
            <p className="font-sans text-stone">Create a new product in your catalog</p>
          </div>
        </div>
        <button
          type="submit"
          form="product-form"
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-500 text-white font-sans font-medium rounded-lg hover:bg-indigo-600 disabled:opacity-50 transition-colors">
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          Create Product
          </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-destructive/5 border border-destructive/20 font-sans text-destructive px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <form id="product-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="bg-white border border-border rounded-card p-6">
            <h2 className="font-sans font-semibold text-charcoal mb-4">Basic Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Product Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter product name"
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-charcoal mb-1">Slug</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      name="slug"
                      value={formData.slug}
                      onChange={handleChange}
                      placeholder="product-slug"
                      className="flex-1 px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                    />
                    <button
                      type="button"
                      onClick={generateSlug}
                      className="px-3 py-2 bg-zinc-50 border border-border font-sans text-stone rounded-lg hover:bg-white text-sm transition-colors"
                    >
                      Generate
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-charcoal mb-1">SKU *</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      name="sku"
                      value={formData.sku}
                      onChange={handleChange}
                      required
                      placeholder="SKU-001"
                      className="flex-1 px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                    />
                    <button
                      type="button"
                      onClick={generateSKU}
                      className="px-3 py-2 bg-zinc-50 border border-border font-sans text-stone rounded-lg hover:bg-white text-sm transition-colors"
                    >
                      Generate
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Short Description</label>
                <input
                  type="text"
                  name="shortDescription"
                  value={formData.shortDescription}
                  onChange={handleChange}
                  placeholder="Brief product description"
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                />
              </div>

              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Full Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Detailed product description"
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                />
              </div>
            </div>
          </div>

          {/* Pricing & Inventory */}
          <div className="bg-white border border-border rounded-card p-6">
            <h2 className="font-sans font-semibold text-charcoal mb-4">Pricing & Inventory</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Selling Price (INR) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">MRP (INR)</label>
                <input
                  type="number"
                  name="mrp"
                  value={formData.mrp}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Initial Stock</label>
                <input
                  type="number"
                  name="stockQuantity"
                  value={formData.stockQuantity}
                  onChange={handleChange}
                  min="0"
                  placeholder="0"
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Low Stock Alert</label>
                <input
                  type="number"
                  name="lowStockThreshold"
                  value={formData.lowStockThreshold}
                  onChange={handleChange}
                  min="0"
                  placeholder="10"
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                />
              </div>
            </div>
          </div>

          {/* Product Details */}
          <div className="bg-white border border-border rounded-card p-6">
            <h2 className="font-sans font-semibold text-charcoal mb-4">Product Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Ingredients</label>
                <textarea
                  name="ingredients"
                  value={formData.ingredients}
                  onChange={handleChange}
                  rows={3}
                  placeholder="List of ingredients"
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Benefits (comma separated)</label>
                <input
                  type="text"
                  name="benefits"
                  value={formData.benefits}
                  onChange={handleChange}
                  placeholder="Benefit 1, Benefit 2, Benefit 3"
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-charcoal mb-1">Dosage Instructions</label>
                  <input
                    type="text"
                    name="dosage"
                    value={formData.dosage}
                    onChange={handleChange}
                    placeholder="e.g., 2 capsules daily"
                    className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                  />
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-charcoal mb-1">Side Effects</label>
                  <input
                    type="text"
                    name="sideEffects"
                    value={formData.sideEffects}
                    onChange={handleChange}
                    placeholder="Known side effects"
                    className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SEO */}
          <div className="bg-white border border-border rounded-card p-6">
            <h2 className="font-sans font-semibold text-charcoal mb-4">SEO</h2>
            <div className="space-y-4">
              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Meta Title</label>
                <input
                  type="text"
                  name="metaTitle"
                  value={formData.metaTitle}
                  onChange={handleChange}
                  placeholder="SEO title for search engines"
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Meta Description</label>
                <textarea
                  name="metaDescription"
                  value={formData.metaDescription}
                  onChange={handleChange}
                  rows={2}
                  placeholder="SEO description for search engines"
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="health, wellness, ayurveda"
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status */}
          <div className="bg-white border border-border rounded-card p-6">
            <h2 className="font-sans font-semibold text-charcoal mb-4">Status</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-border text-zinc-800 focus:ring-indigo-500"
                />
                <span className="font-sans text-sm text-charcoal">Active (visible to customers)</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-border text-zinc-800 focus:ring-indigo-500"
                />
                <span className="font-sans text-sm text-charcoal">Featured product</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isPremium"
                  checked={formData.isPremium}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-border text-zinc-800 focus:ring-indigo-500"
                />
                <span className="font-sans text-sm text-charcoal">Premium product</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="hasGold"
                  checked={formData.hasGold}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-border text-zinc-800 focus:ring-indigo-500"
                />
                <span className="font-sans text-sm text-charcoal">Contains Gold</span>
              </label>
            </div>
          </div>

          {/* Category */}
          <div className="bg-white border border-border rounded-card p-6">
            <h2 className="font-sans font-semibold text-charcoal mb-4">Category *</h2>
            <select
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              required
              className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
            >
              <option value="">Select Category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Images Note */}
          <div className="bg-white border border-border rounded-card p-6">
            <h2 className="font-sans font-semibold text-charcoal mb-4">Images</h2>
            <div className="text-center py-6 border-2 border-dashed border-border rounded-lg">
              <ImageIcon className="w-10 h-10 mx-auto text-gray-300 mb-2" />
              <p className="text-sm text-gray-500 mb-1">Images can be added after creation</p>
              <p className="text-xs text-gray-400">Create the product first, then add images</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
