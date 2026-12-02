'use client';

import { useState, useEffect } from 'react';
import {
  Plus, Pencil, Trash2, Folder, X, Check, AlertTriangle
} from 'lucide-react';
import { Button, Badge } from '@/components/ui';

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  parentId: string | null;
  parentName: string | null;
  productCount: number;
  isActive: boolean;
  sortOrder: number;
  children?: Category[];
}

interface CategoryFormData {
  name: string;
  slug: string;
  description: string;
  image: string;
  parentId: string;
  isActive: boolean;
  sortOrder: number;
}

const initialFormData: CategoryFormData = {
  name: '',
  slug: '',
  description: '',
  image: '',
  parentId: '',
  isActive: true,
  sortOrder: 0
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [flatCategories, setFlatCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState<CategoryFormData>(initialFormData);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/v1/admin/categories', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setCategories(data.data.tree || []);
        setFlatCategories(data.data.flat || []);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  };

  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      name,
      slug: editingCategory ? prev.slug : generateSlug(name)
    }));
  };

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormData(initialFormData);
    setError('');
    setShowModal(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      image: category.image || '',
      parentId: category.parentId || '',
      isActive: category.isActive,
      sortOrder: category.sortOrder
    });
    setError('');
    setShowModal(true);
  };

  const openDeleteModal = (category: Category) => {
    setDeletingCategory(category);
    setShowDeleteModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError('Category name is required');
      return;
    }

    try {
      setSaving(true);
      setError('');
      const token = localStorage.getItem('adminToken');

      const url = editingCategory
        ? `/api/v1/admin/categories/${editingCategory.id}`
        : '/api/v1/admin/categories';

      const method = editingCategory ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...formData, parentId: formData.parentId || null })
      });

      if (response.ok) {
        setShowModal(false);
        fetchCategories();
      } else {
        const data = await response.json();
        setError(data.error || data.message || 'Failed to save category');
      }
    } catch (error) {
      console.error('Error saving category:', error);
      setError('An error occurred while saving');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingCategory) return;

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/v1/admin/categories/${deletingCategory.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setShowDeleteModal(false);
        setDeletingCategory(null);
        fetchCategories();
      }
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  const toggleActive = async (category: Category) => {
    try {
      const token = localStorage.getItem('adminToken');
      await fetch(`/api/v1/admin/categories/${category.id}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !category.isActive })
      });
      fetchCategories();
    } catch (error) {
      console.error('Error toggling category:', error);
    }
  };

  const renderCategoryRow = (category: Category, level: number = 0) => {
    return (
      <div key={category.id}>
        <div
          className={`flex items-center justify-between p-4 hover:bg-ivory/50 transition-colors ${
            level > 0 ? 'border-l-2 border-forest/20 ml-6' : ''
          }`}
          style={{ paddingLeft: level > 0 ? `${level * 24 + 16}px` : '16px' }}
        >
          <div className="flex items-center gap-4 flex-1">
            {category.image ? (
              <img
                src={category.image}
                alt={category.name}
                className="w-12 h-12 rounded-lg object-cover"
              />
            ) : (
              <div className="w-12 h-12 bg-ivory border border-border rounded-lg flex items-center justify-center">
                <Folder className="w-6 h-6 text-forest" />
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-sans font-medium text-charcoal truncate">{category.name}</h3>
                {!category.isActive && (
                  <Badge variant="muted">Inactive</Badge>
                )}
              </div>
              <p className="font-sans text-sm text-stone truncate">
                {category.slug} • {category.productCount} products
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleActive(category)}
              className={`p-2 rounded-lg transition-colors ${
                category.isActive
                  ? 'bg-forest/10 text-forest hover:bg-forest/20'
                  : 'bg-ivory text-stone hover:bg-muted/10'
              }`}
              title={category.isActive ? 'Deactivate' : 'Activate'}
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={() => openEditModal(category)}
              className="p-2 hover:bg-ivory rounded-lg transition-colors"
              title="Edit"
            >
              <Pencil className="w-4 h-4 text-stone" />
            </button>
            <button
              onClick={() => openDeleteModal(category)}
              className="p-2 hover:bg-destructive/5 rounded-lg transition-colors"
              title="Delete"
            >
              <Trash2 className="w-4 h-4 text-destructive" />
            </button>
          </div>
        </div>

        {category.children && category.children.length > 0 && (
          <div>
            {category.children.map(child => renderCategoryRow(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-charcoal">Categories</h1>
          <p className="font-sans text-stone mt-1">Organize your products into categories</p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreateModal}>
          <Plus className="w-5 h-5" />
          Add Category
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Categories', value: flatCategories.length, icon: Folder },
          { label: 'Parent Categories', value: flatCategories.filter(c => !c.parentId).length, icon: Folder },
          { label: 'Sub-Categories', value: flatCategories.filter(c => c.parentId).length, icon: Folder },
          { label: 'Active', value: flatCategories.filter(c => c.isActive).length, icon: Check },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-white border border-border rounded-card p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-forest/10 rounded-lg">
                <Icon className="w-5 h-5 text-forest" />
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-charcoal">{value}</p>
                <p className="font-sans text-sm text-stone">{label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Categories List */}
      <div className="bg-white border border-border rounded-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-forest mx-auto"></div>
            <p className="font-sans text-stone mt-2">Loading categories...</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="p-8 text-center">
            <Folder className="w-12 h-12 text-muted mx-auto" />
            <p className="font-sans text-stone mt-2">No categories yet</p>
            <button
              onClick={openCreateModal}
              className="mt-4 font-sans text-forest hover:text-forest-dark font-medium transition-colors"
            >
              Create your first category
            </button>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {categories.map(category => renderCategoryRow(category))}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-border rounded-card max-w-lg w-full">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-charcoal">
                {editingCategory ? 'Edit Category' : 'Create Category'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-ivory rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-stone" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 bg-destructive/5 border border-destructive/20 rounded-lg font-sans text-destructive text-sm">
                  {error}
                </div>
              )}

              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent font-sans text-charcoal"
                  placeholder="e.g., Digestive Care"
                  required
                />
              </div>

              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Slug</label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent font-sans text-charcoal"
                  placeholder="digestive-care"
                />
                <p className="font-sans text-xs text-stone mt-1">URL-friendly name (auto-generated)</p>
              </div>

              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Parent Category</label>
                <select
                  value={formData.parentId}
                  onChange={(e) => setFormData(prev => ({ ...prev, parentId: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-forest font-sans text-charcoal bg-white"
                >
                  <option value="">None (Top Level)</option>
                  {flatCategories
                    .filter(c => c.id !== editingCategory?.id && !c.parentId)
                    .map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))
                  }
                </select>
              </div>

              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent font-sans text-charcoal resize-none"
                  placeholder="Brief description of this category..."
                />
              </div>

              <div>
                <label className="block font-sans text-sm font-medium text-charcoal mb-1">Image URL</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={formData.image}
                    onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                    className="flex-1 px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent font-sans text-charcoal"
                    placeholder="https://..."
                  />
                  {formData.image && (
                    <img src={formData.image} alt="Preview" className="w-10 h-10 rounded-lg object-cover" />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-charcoal mb-1">Sort Order</label>
                  <input
                    type="number"
                    value={formData.sortOrder}
                    onChange={(e) => setFormData(prev => ({ ...prev, sortOrder: parseInt(e.target.value) || 0 }))}
                    className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-forest font-sans text-charcoal"
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                      className="w-5 h-5 rounded border-border text-forest focus:ring-forest"
                    />
                    <span className="font-sans text-sm text-charcoal">Active</span>
                  </label>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  loading={saving}
                  className="flex-1"
                >
                  {saving ? 'Saving...' : editingCategory ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && deletingCategory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-border rounded-card max-w-md w-full p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-destructive/10 rounded-full">
                <AlertTriangle className="w-6 h-6 text-destructive" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-charcoal">Delete Category</h3>
                <p className="font-sans text-stone text-sm">This action cannot be undone</p>
              </div>
            </div>

            <p className="font-sans text-stone mb-6">
              Are you sure you want to delete <strong className="text-charcoal">{deletingCategory.name}</strong>?
              {deletingCategory.productCount > 0 && (
                <span className="block mt-2 text-gold-dark font-sans text-sm">
                  Warning: This category has {deletingCategory.productCount} products.
                </span>
              )}
            </p>

            <div className="flex gap-3">
              <Button
                variant="secondary"
                size="sm"
                className="flex-1"
                onClick={() => { setShowDeleteModal(false); setDeletingCategory(null); }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="flex-1"
                onClick={handleDelete}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
