import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  FolderTree,
  CheckCircle2,
  XCircle,
  ImageOff,
  X,
} from 'lucide-react';
import { Category } from '../types/category.types';
import { categoryService } from '../services/category.service';
import { AddCategoryModal } from './AddCategoryModal';
import { DeleteConfirmationModal } from '../../../components/common/DeleteConfirmationModal';

const ITEMS_PER_PAGE = 5;

export const CategoryManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [brokenImageIds, setBrokenImageIds] = useState<Set<string>>(new Set());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await categoryService.getAllCategories();
      if (response.success && response.data?.categories) {
        setCategories(response.data.categories);
      } else {
        setError(response.message || 'Failed to load categories.');
      }
    } catch (err: unknown) {
      if (isAxiosError(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Unable to load categories. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => {
      setSuccessMessage(null);
    }, 3500);
    return () => clearTimeout(timer);
  }, [successMessage]);

  const summary = useMemo(() => {
    const total = categories.length;
    const active = categories.filter((c) => c.status === 'active').length;
    const inactive = categories.filter((c) => c.status === 'inactive').length;
    return { total, active, inactive };
  }, [categories]);

  const filteredCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return categories;
    return categories.filter((cat) => cat.name.toLowerCase().includes(query));
  }, [categories, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / ITEMS_PER_PAGE));

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedCategories = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredCategories.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredCategories, currentPage]);

  const handleImageError = (id: string) => {
    setBrokenImageIds((prev) => new Set(prev).add(id));
  };

  const handleAddCategory = (_newCategory: Category) => {
    setSuccessMessage('Category created successfully.');
    fetchCategories();
  };

  const handleUpdateCategory = (updatedCategory: Category) => {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === updatedCategory.id ? updatedCategory : cat))
    );
    setBrokenImageIds((prev) => {
      if (!prev.has(updatedCategory.id)) return prev;
      const next = new Set(prev);
      next.delete(updatedCategory.id);
      return next;
    });
    setSuccessMessage('Category updated successfully.');
    fetchCategories();
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete || categoryToDelete.productCount > 0 || isDeleting) return;

    setIsDeleting(true);
    setDeleteError(null);
    try {
      const response = await categoryService.deleteCategory(categoryToDelete.id);
      if (response.success) {
        setCategoryToDelete(null);
        setSuccessMessage('Category deleted successfully.');
        fetchCategories();
      } else {
        setDeleteError(response.message || 'Failed to delete category.');
      }
    } catch (err: unknown) {
      if (isAxiosError(err) && err.response?.data?.message) {
        setDeleteError(err.response.data.message);
      } else if (err instanceof Error) {
        setDeleteError(err.message);
      } else {
        setDeleteError('Unable to delete category. Please try again.');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (isoDate: string) => {
    const parsed = new Date(isoDate);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      {/* ── Page Header ────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl text-text-main font-normal">
            Category Management
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Manage your jewellery product categories.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-primary text-surface text-xs font-medium tracking-wide hover:bg-primary/90 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {/* ── Summary Cards ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-surface border border-border rounded-lg p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-text-secondary mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">
              Total Categories
            </span>
            <FolderTree className="w-4 h-4 text-primary" />
          </div>
          <div className="font-serif text-2xl text-text-main font-semibold">
            {summary.total}
          </div>
          <p className="text-[11px] text-text-secondary mt-2">
            All configured collections
          </p>
        </div>

        <div className="bg-surface border border-border rounded-lg p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-text-secondary mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">
              Active Categories
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="font-serif text-2xl text-text-main font-semibold">
            {summary.active}
          </div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-2">
            Visible in storefront
          </p>
        </div>

        <div className="bg-surface border border-border rounded-lg p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-text-secondary mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">
              Inactive Categories
            </span>
            <XCircle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="font-serif text-2xl text-text-main font-semibold">
            {summary.inactive}
          </div>
          <p className="text-[11px] text-text-secondary mt-2">
            Hidden from customers
          </p>
        </div>
      </div>

      {/* ── Search Bar ─────────────────────────────────────────── */}
      <div className="bg-surface border border-border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="relative w-full sm:max-w-sm">
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-text-secondary hover:text-text-main transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
          )}
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories by name..."
            aria-label="Search categories by name"
            className="w-full pl-9 pr-4 py-2 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors"
          />
        </div>
        <p className="text-xs text-text-secondary">
          Showing <span className="font-medium text-text-main">{filteredCategories.length}</span> of{' '}
          <span className="font-medium text-text-main">{categories.length}</span> categories
        </p>
      </div>

      {/* ── Category Table / Empty States ──────────────────────── */}
      {successMessage && (
        <div className="mb-4 p-3 rounded-md bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400">
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            aria-label="Dismiss success message"
            className="p-0.5 hover:opacity-75"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      <div className="bg-surface border border-border rounded-lg overflow-hidden">
        {isLoading ? (
          <div className="py-16 px-6 text-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-text-secondary">Loading categories...</p>
          </div>
        ) : error ? (
          <div className="py-16 px-6 text-center">
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto mb-3">
              <XCircle className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-lg text-text-main mb-1">
              Failed to load categories
            </h2>
            <p className="text-xs text-text-secondary max-w-sm mx-auto mb-4">
              {error}
            </p>
            <button
              type="button"
              onClick={fetchCategories}
              className="px-4 py-2 rounded-md bg-primary text-surface text-xs font-medium hover:opacity-90 transition-opacity"
            >
              Retry
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
              <FolderTree className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-lg text-text-main mb-1">
              No categories yet
            </h2>
            <p className="text-xs text-text-secondary max-w-sm mx-auto">
              Get started by adding your first jewellery category to organize your catalog.
            </p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
              <Search className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-lg text-text-main mb-1">
              No matching categories
            </h2>
            <p className="text-xs text-text-secondary max-w-sm mx-auto mb-4">
              No categories matched &ldquo;{searchQuery}&rdquo;. Try a different name or clear your search.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="px-3.5 py-2 rounded-md border border-border text-xs text-text-main hover:border-primary hover:text-primary transition-colors"
            >
              Clear search
            </button>
          </div>
        ) : (
          <>
            {/* ── Mobile Card View (< md) ──────────────────────────── */}
            <div className="md:hidden divide-y divide-border">
              {paginatedCategories.map((category) => (
                <div key={category.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-md overflow-hidden border border-border bg-bg flex items-center justify-center flex-shrink-0">
                        {brokenImageIds.has(category.id) ? (
                          <ImageOff className="w-4 h-4 text-text-secondary/50" />
                        ) : (
                          <img
                            src={category.image}
                            alt={category.name}
                            onError={() => handleImageError(category.id)}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-medium text-sm text-text-main truncate">
                          {category.name}
                        </h3>
                        <span
                          className={`mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium capitalize ${
                            category.status === 'active'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {category.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {category.description && (
                    <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
                      {category.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-4 text-xs text-text-secondary">
                      <span>
                        Products:{' '}
                        <span className="font-medium text-text-main">
                          {category.productCount}
                        </span>
                      </span>
                      <span>
                        Order:{' '}
                        <span className="font-medium text-text-main">
                          {category.displayOrder}
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/categories/${category.id}`)}
                        aria-label={`View Details for ${category.name}`}
                        title="View Details"
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-md border border-border text-text-secondary hover:text-primary hover:border-primary/50 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCategory(category)}
                        aria-label={`Edit ${category.name}`}
                        title="Edit category"
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-md border border-border text-text-secondary hover:text-primary hover:border-primary/50 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCategoryToDelete(category)}
                        aria-label={`Delete ${category.name}`}
                        title="Delete category"
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-md border border-border text-text-secondary hover:text-red-500 hover:border-red-500/50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* ── Desktop Table View (>= md) ───────────────────────── */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-bg/60 text-[11px] uppercase tracking-wider text-text-secondary">
                  <th className="py-3.5 px-4 font-medium">Category</th>
                  <th className="py-3.5 px-4 font-medium">Products</th>
                  <th className="py-3.5 px-4 font-medium">Display Order</th>
                  <th className="py-3.5 px-4 font-medium">Description</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-4 font-medium">Created Date</th>
                  <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {paginatedCategories.map((category) => (
                  <tr
                    key={category.id}
                    className="hover:bg-bg/40 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-md overflow-hidden border border-border bg-bg flex items-center justify-center flex-shrink-0">
                          {brokenImageIds.has(category.id) ? (
                            <ImageOff className="w-4 h-4 text-text-secondary/50" />
                          ) : (
                            <img
                              src={category.image}
                              alt={category.name}
                              onError={() => handleImageError(category.id)}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          )}
                        </div>
                        <span className="font-medium text-text-main whitespace-nowrap">
                          {category.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-text-main font-medium whitespace-nowrap">
                      {category.productCount}
                    </td>
                    <td className="py-3.5 px-4 text-text-secondary whitespace-nowrap">
                      {category.displayOrder}
                    </td>
                    <td className="py-3.5 px-4 text-text-secondary max-w-xs">
                      <p className="line-clamp-2">{category.description}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium capitalize ${
                          category.status === 'active'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {category.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-text-secondary whitespace-nowrap">
                      {formatDate(category.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/categories/${category.id}`)}
                          aria-label={`View Details for ${category.name}`}
                          title="View Details"
                          className="p-2 rounded-md border border-border text-text-secondary hover:text-primary hover:border-primary/50 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCategory(category)}
                          aria-label={`Edit ${category.name}`}
                          title="Edit category"
                          className="p-2 rounded-md border border-border text-text-secondary hover:text-primary hover:border-primary/50 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCategoryToDelete(category)}
                          aria-label={`Delete ${category.name}`}
                          title="Delete category"
                          className="p-2 rounded-md border border-border text-text-secondary hover:text-red-500 hover:border-red-500/50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>

            {/* ── Pagination Controls ──────────────────────────────── */}
            <div className="border-t border-border px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-bg/40">
              <p className="text-xs text-text-secondary">
                Page <span className="font-medium text-text-main">{currentPage}</span> of{' '}
                <span className="font-medium text-text-main">{totalPages}</span> &middot;{' '}
                <span className="font-medium text-text-main">{filteredCategories.length}</span>{' '}
                {filteredCategories.length === 1 ? 'category' : 'categories'}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="min-h-[40px] px-3.5 py-2 rounded-md border border-border text-xs font-medium text-text-main hover:border-primary hover:text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-border disabled:hover:text-text-main"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="min-h-[40px] px-3.5 py-2 rounded-md border border-border text-xs font-medium text-text-main hover:border-primary hover:text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-border disabled:hover:text-text-main"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ── Add / Edit Category Modal ──────────────────────────── */}
      <AddCategoryModal
        isOpen={isAddModalOpen || Boolean(editingCategory)}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingCategory(null);
        }}
        onAddCategory={handleAddCategory}
        onUpdateCategory={handleUpdateCategory}
        nextDisplayOrder={categories.length + 1}
        existingCategories={categories}
        editingCategory={editingCategory}
      />

      {/* ── Delete Category Confirmation Modal ─────────────────── */}
      <DeleteConfirmationModal
        isOpen={Boolean(categoryToDelete)}
        onClose={() => {
          if (!isDeleting) {
            setCategoryToDelete(null);
            setDeleteError(null);
          }
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Category?"
        itemName={categoryToDelete?.name ?? ''}
        isDeleteDisabled={isDeleting || (categoryToDelete?.productCount ?? 0) > 0}
        confirmLabel={isDeleting ? 'Deleting...' : 'Delete Category'}
        warningMessage={
          deleteError ||
          (categoryToDelete && categoryToDelete.productCount > 0
            ? `This category contains ${categoryToDelete.productCount} ${
                categoryToDelete.productCount === 1 ? 'product' : 'products'
              }. Reassign or remove those products before deleting this category.`
            : undefined)
        }
      />
    </div>
  );
};

export default CategoryManagementPage;

