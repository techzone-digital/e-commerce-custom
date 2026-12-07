import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  FolderTree,
  ImageOff,
  Tag,
  Layers,
  Package,
  Pencil,
} from 'lucide-react';
import { categoryService } from '../services/category.service';
import { Category, CategoryStatus } from '../types/category.types';
import { AddCategoryModal } from './AddCategoryModal';

const formatDate = (iso?: string): string => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const renderStatusBadge = (status: CategoryStatus) => {
  const isActive = status === 'active';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
        isActive
          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
          : 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isActive ? 'bg-emerald-500' : 'bg-zinc-400'
        }`}
      />
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
};

export const CategoryDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [category, setCategory] = useState<Category | null>(null);
  const [isImageBroken, setIsImageBroken] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const fetchCategory = useCallback(async () => {
    if (!id) {
      setNotFound(true);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setNotFound(false);

    try {
      const res = await categoryService.getCategoryById(id);
      if (res.success && res.data?.category) {
        setCategory(res.data.category);
        setIsImageBroken(false);
      } else {
        setNotFound(true);
      }
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 404) {
        setNotFound(true);
      } else {
        const message =
          (err as { response?: { data?: { message?: string } } })?.response?.data
            ?.message ||
          (err instanceof Error
            ? err.message
            : 'Failed to load category details.');
        setError(message);
      }
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCategory();
  }, [fetchCategory]);

  if (isLoading) {
    return (
      <div className="py-20 px-4 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-7 h-7 text-primary animate-spin" />
        <p className="text-xs text-text-secondary">Loading category details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <button
          type="button"
          onClick={() => navigate('/admin/categories')}
          className="inline-flex items-center gap-2 min-h-[36px] px-2 -ml-2 rounded-md text-xs font-medium text-text-secondary hover:text-text-main hover:bg-surface transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Categories</span>
        </button>

        <div className="bg-surface border border-border rounded-lg py-16 px-4 text-center flex flex-col items-center justify-center gap-3">
          <AlertCircle className="w-7 h-7 text-red-500" />
          <p className="text-sm font-medium text-text-main">
            Unable to load category details
          </p>
          <p className="text-xs text-text-secondary max-w-md">{error}</p>
          <button
            type="button"
            onClick={fetchCategory}
            className="mt-1 px-4 py-2 rounded-md bg-primary text-surface text-xs font-medium hover:bg-primary/90 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (notFound || !category) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <button
          type="button"
          onClick={() => navigate('/admin/categories')}
          className="inline-flex items-center gap-2 min-h-[36px] px-2 -ml-2 rounded-md text-xs font-medium text-text-secondary hover:text-text-main hover:bg-surface transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Categories</span>
        </button>

        <div className="bg-surface border border-border rounded-lg py-16 px-4 text-center flex flex-col items-center justify-center gap-3">
          <FolderTree className="w-8 h-8 text-text-secondary/50" />
          <p className="text-sm font-medium text-text-main">Category not found</p>
          <p className="text-xs text-text-secondary">
            The category you are looking for does not exist or has been removed.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* ── Page Header ────────────────────────────────────────── */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => navigate('/admin/categories')}
          className="inline-flex items-center gap-2 min-h-[36px] px-2 -ml-2 rounded-md text-xs font-medium text-text-secondary hover:text-text-main hover:bg-surface transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Categories</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-serif text-2xl sm:text-3xl text-text-main font-normal break-words">
              {category.name}
            </h1>
            <p className="text-xs text-text-secondary mt-1 break-all">
              Slug: <span className="font-mono text-text-main">{category.slug}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {renderStatusBadge(category.status)}
            <button
              type="button"
              onClick={() => setIsEditModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 min-h-[36px] px-4 py-2 rounded-md bg-primary text-surface text-xs font-medium tracking-wide hover:bg-primary/90 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Category</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Main Two-Column Section ────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Column: Category Image */}
        <div className="lg:col-span-6 bg-surface border border-border rounded-lg p-4 sm:p-5 flex items-center justify-center">
          <div className="aspect-[4/3] max-h-[380px] w-full rounded-md overflow-hidden border border-border bg-bg flex items-center justify-center">
            {!category.image || isImageBroken ? (
              <div className="flex flex-col items-center justify-center gap-2 text-text-secondary/50">
                <ImageOff className="w-8 h-8" />
                <span className="text-xs">No image available</span>
              </div>
            ) : (
              <img
                src={category.image}
                alt={category.name}
                onError={() => setIsImageBroken(true)}
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </div>

        {/* Right Column: Category Summary */}
        <div className="lg:col-span-6 bg-surface border border-border rounded-lg p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-text-main font-normal">
              {category.name}
            </h2>
            <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">
              {category.description || 'No description provided for this category.'}
            </p>
          </div>

          <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-bg border border-border flex items-center justify-center text-primary shrink-0">
                <Tag className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] uppercase tracking-wider text-text-secondary block mb-1">
                  Status
                </span>
                {renderStatusBadge(category.status)}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-bg border border-border flex items-center justify-center text-primary shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] uppercase tracking-wider text-text-secondary block">
                  Display Order
                </span>
                <span className="text-text-main font-medium">
                  {category.displayOrder}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-bg border border-border rounded-lg p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center text-primary shrink-0">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-text-secondary block">
                Product Count
              </span>
              <span className="font-serif text-2xl sm:text-3xl font-semibold text-text-main">
                {category.productCount}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Category Information Card ──────────────────────────── */}
      <div className="bg-surface border border-border rounded-lg p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="w-1 h-4 bg-primary rounded-full" />
          <h2 className="font-serif text-lg font-medium text-text-main">
            Category Information
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div className="min-w-0">
            <span className="text-[11px] uppercase tracking-wider text-text-secondary block mb-1">
              Category Slug
            </span>
            <span className="font-mono text-text-main font-medium break-all">
              {category.slug}
            </span>
          </div>

          <div>
            <span className="text-[11px] uppercase tracking-wider text-text-secondary block mb-1">
              Display Order
            </span>
            <span className="text-text-main font-medium">
              {category.displayOrder}
            </span>
          </div>

          <div>
            <span className="text-[11px] uppercase tracking-wider text-text-secondary block mb-1">
              Created At
            </span>
            <span className="text-text-secondary">
              {formatDate(category.createdAt)}
            </span>
          </div>

          <div>
            <span className="text-[11px] uppercase tracking-wider text-text-secondary block mb-1">
              Updated At
            </span>
            <span className="text-text-secondary">
              {formatDate(category.updatedAt)}
            </span>
          </div>
        </div>
      </div>

      {/* ── Edit Category Modal ────────────────────────────────── */}
      <AddCategoryModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onAddCategory={() => {}}
        onUpdateCategory={(updated) => {
          setCategory(updated);
          setIsImageBroken(false);
          setIsEditModalOpen(false);
        }}
        editingCategory={category}
        existingCategories={[category]}
        nextDisplayOrder={category.displayOrder}
      />
    </div>
  );
};

export default CategoryDetailsPage;
