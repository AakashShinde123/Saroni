'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Save, Package, Loader2
} from 'lucide-react';
import MultiImageUploader, { ProductImage } from '@/components/admin/MultiImageUploader';
import ImagePresentationEditor, { type ImagePresentationDraft } from '@/components/admin/ImagePresentationEditor';

interface Category {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  shortDescription: string;
  price: number;
  mrp: number | null;
  stockQuantity: number;
  lowStockThreshold: number;
  isActive: boolean;
  isFeatured: boolean;
  isPremium: boolean;
  hasGold: boolean;
  categoryId: string;
  category: Category | null;
  images: ProductImage[];
  ingredients: string | null;
  benefits: string[];
  dosage: string | null;
  sideEffects: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  tags: string[];
}

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    sku: '',
    description: '',
    shortDescription: '',
    price: '',
    mrp: '',
    stockQuantity: '',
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

  const [images, setImages] = useState<ProductImage[]>([]);
  const [presentation, setPresentation] = useState<ImagePresentationDraft | null>(null);

  useEffect(() => {
    fetchProduct();
    fetchCategories();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/admin/products/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (data.success && data.product) {
        const p = data.product;
        setFormData({
          name: p.name || '',
          slug: p.slug || '',
          sku: p.sku || '',
          description: p.description || '',
          shortDescription: p.shortDescription || '',
          price: p.price?.toString() || '',
          mrp: p.mrp?.toString() || '',
          stockQuantity: p.stockQuantity?.toString() || '0',
          lowStockThreshold: p.lowStockThreshold?.toString() || '10',
          isActive: p.isActive ?? true,
          isFeatured: p.isFeatured ?? false,
          isPremium: p.isPremium ?? false,
          hasGold: p.hasGold ?? false,
          categoryId: p.categoryId || '',
          ingredients: p.ingredients || '',
          benefits: p.benefits?.join(', ') || '',
          dosage: p.dosage || '',
          sideEffects: p.sideEffects || '',
          metaTitle: p.metaTitle || '',
          metaDescription: p.metaDescription || '',
          tags: p.tags?.join(', ') || '',
        });
        setImages(p.images || []);
        setPresentation((p.imagePresentation as ImagePresentationDraft | null) ?? null);
      } else {
        setError('Product not found');
      }
    } catch (err) {
      console.error('Fetch product error:', err);
      setError('Failed to load product');
    } finally {
      setIsLoading(false);
    }
  };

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
    setIsSaving(true);
    setError('');
    setSuccess('');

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
        imagePresentation: presentation ?? null,
      };

      const res = await fetch(`/api/v1/admin/products/${productId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        setSuccess('Product updated successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || data.message || 'Failed to update product');
      }
    } catch (err) {
      console.error('Update error:', err);
      setError('Failed to update product');
    } finally {
      setIsSaving(false);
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-800" />
      </div>
    );
  }

  if (error && !formData.name) {
    return (
      <div className="text-center py-12">
        <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
        <h2 className="font-serif text-xl font-semibold text-charcoal mb-2">Product Not Found</h2>
        <p className="text-gray-500 mb-4">{error}</p>
        <Link href="/admin/products" className="font-sans text-zinc-800 hover:underline">
          Back to Products
        </Link>
      </div>
    );
  }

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
            <h1 className="font-serif text-2xl font-bold text-charcoal">Edit Product</h1>
            <p className="font-sans text-stone">{formData.name}</p>
          </div>
        </div>
        <button
          type="submit"
          form="product-edit-form"
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-500 text-white font-sans font-medium rounded-lg hover:bg-indigo-600 disabled:opacity-50 transition-colors"
        >
          {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          Save Changes
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-destructive/5 border border-destructive/20 font-sans text-destructive px-4 py-3 rounded-lg">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-zinc-900/5 border border-zinc-300/20 font-sans text-zinc-800 px-4 py-3 rounded-lg">
          {success}
        </div>
      )}

      <form id="product-edit-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                  <input
                    type="text"
                    name="sku"
                    value={formData.sku}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                  />
                </div>
              </div>

              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Short Description</label>
                <input
                  type="text"
                  name="shortDescription"
                  value={formData.shortDescription}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                />
              </div>

              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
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
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Price (INR) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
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
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
                />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Stock Quantity</label>
                <input
                  type="number"
                  name="stockQuantity"
                  value={formData.stockQuantity}
                  onChange={handleChange}
                  min="0"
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
                  <label className="block font-sans text-sm font-medium text-charcoal mb-1">Dosage</label>
                  <input
                    type="text"
                    name="dosage"
                    value={formData.dosage}
                    onChange={handleChange}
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
                  placeholder="tag1, tag2, tag3"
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
                <span className="font-sans text-sm text-charcoal">Active</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-border text-zinc-800 focus:ring-indigo-500"
                />
                <span className="font-sans text-sm text-charcoal">Featured</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isPremium"
                  checked={formData.isPremium}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-border text-zinc-800 focus:ring-indigo-500"
                />
                <span className="font-sans text-sm text-charcoal">Premium</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="hasGold"
                  checked={formData.hasGold}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-border text-zinc-800 focus:ring-indigo-500"
                />
                <span className="font-sans text-sm text-charcoal">Has Gold</span>
              </label>
            </div>
          </div>

          {/* Category */}
          <div className="bg-white border border-border rounded-card p-6">
            <h2 className="font-sans font-semibold text-charcoal mb-4">Category</h2>
            <select
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal"
            >
              <option value="">Select Category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

        </div>
      </form>

      {/* Product Images - Full Width Below Form */}
      <div className="bg-white border border-border rounded-card p-6">
        <h2 className="font-sans font-semibold text-charcoal mb-4">Product Images</h2>
        <MultiImageUploader
          productId={productId}
          productName={formData.name}
          images={images}
          onImagesChange={setImages}
          maxImages={5}
        />
      </div>

      {/* Image Presentation (Phase 5) — full width below images */}
      <div className="bg-white border border-border rounded-card p-6">
        <h2 className="font-sans font-semibold text-charcoal mb-1">Image Presentation</h2>
        <p className="text-sm text-stone mb-5">Control how this product is staged on the storefront — background, gradient, scale, position, shadow and more. Preview before publishing; originals are never modified.</p>
        <ImagePresentationEditor
          key={images[0]?.url ?? 'no-image'}
          images={images}
          initialPresentation={presentation}
          onChange={setPresentation}
        />
      </div>
    </div>
  );
}
