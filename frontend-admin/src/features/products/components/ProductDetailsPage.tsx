import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  Package,
  ImageOff,
  Sparkles,
  Star,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Gem,
  Truck,
  Clock,
  Settings2,
  Edit2,
} from 'lucide-react';
import { productService } from '../services/product.service';
import { categoryService } from '../../categories/services/category.service';
import { ApiProduct, BackendProductStatus, Product } from '../types/product.types';
import { AvailabilityBadge } from './AvailabilityBadge';
import { AddProductModal } from './AddProductModal';

const formatPrice = (amount: number): string =>
  `₹${amount.toLocaleString('en-IN')}`;

const formatDate = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const renderStatusBadge = (status: BackendProductStatus) => {
  const styles: Record<BackendProductStatus, string> = {
    active:
      'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
    inactive:
      'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20',
    draft:
      'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
  };
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium border ${styles[status]}`}
    >
      {label}
    </span>
  );
};

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<ApiProduct | null>(null);
  const [categoryName, setCategoryName] = useState<string>('');
  const [categorySlug, setCategorySlug] = useState<string>('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [brokenImages, setBrokenImages] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [openSections, setOpenSections] = useState({
    description: true,
    specifications: true,
    info: true,
  });

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const fetchProduct = useCallback(async () => {
    if (!id) {
      setNotFound(true);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setNotFound(false);

    try {
      const res = await productService.getProductById(id);
      if (res.success && res.data?.product) {
        const fetched = res.data.product;
        setProduct(fetched);
        setSelectedImageIndex(0);
        setBrokenImages(new Set());

        try {
          const catRes = await categoryService.getCategoryById(fetched.categoryId);
          if (catRes.success && catRes.data?.category) {
            setCategoryName(catRes.data.category.name);
            setCategorySlug(catRes.data.category.slug || '');
          } else {
            setCategoryName(fetched.categoryId);
            setCategorySlug('');
          }
        } catch {
          setCategoryName(fetched.categoryId);
          setCategorySlug('');
        }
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
          (err instanceof Error ? err.message : 'Failed to load product details.');
        setError(message);
      }
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  const handleImageError = (index: number) => {
    setBrokenImages((prev) => new Set(prev).add(index));
  };

  if (isLoading) {
    return (
      <div className="py-20 px-4 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-7 h-7 text-primary animate-spin" />
        <p className="text-xs text-text-secondary">Loading product details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => navigate('/admin/products')}
          className="inline-flex items-center gap-2 text-xs text-text-secondary hover:text-text-main transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Products</span>
        </button>

        <div className="bg-surface border border-border rounded-lg py-16 px-4 text-center flex flex-col items-center justify-center gap-3">
          <AlertCircle className="w-7 h-7 text-red-500" />
          <p className="text-sm font-medium text-text-main">
            Unable to load product details
          </p>
          <p className="text-xs text-text-secondary max-w-md">{error}</p>
          <button
            type="button"
            onClick={fetchProduct}
            className="mt-1 px-4 py-2 rounded-md bg-primary text-surface text-xs font-medium hover:bg-primary/90 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => navigate('/admin/products')}
          className="inline-flex items-center gap-2 text-xs text-text-secondary hover:text-text-main transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Products</span>
        </button>

        <div className="bg-surface border border-border rounded-lg py-16 px-4 text-center flex flex-col items-center justify-center gap-3">
          <Package className="w-8 h-8 text-text-secondary/50" />
          <p className="text-sm font-medium text-text-main">Product not found</p>
          <p className="text-xs text-text-secondary">
            The product you are looking for does not exist or has been removed.
          </p>
        </div>
      </div>
    );
  }

  const images = product.images ?? [];
  const activeImage = images[selectedImageIndex];
  const specEntries = Object.entries(product.specifications ?? {}).filter(
    ([, val]) => Boolean(val)
  );
  const discountPercent =
    product.mrp !== undefined && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* ── Compact Page Header ────────────────────────────────── */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => navigate('/admin/products')}
          className="inline-flex items-center gap-2 min-h-[36px] px-2 -ml-2 rounded-md text-xs font-medium text-text-secondary hover:text-text-main hover:bg-surface transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Products</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-serif text-2xl sm:text-3xl text-text-main font-normal break-words">
              {product.name}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-text-secondary">
              <span>
                SKU: <span className="font-mono text-text-main">{product.sku}</span>
              </span>
              <span className="text-border">|</span>
              <span className="break-all">
                Slug: <span className="font-mono text-text-main">{product.slug}</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {product.isFeatured && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20">
                <Star className="w-3 h-3" />
                Featured
              </span>
            )}
            {product.isNew && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border bg-primary/10 text-primary border-primary/20">
                <Sparkles className="w-3 h-3" />
                New Arrival
              </span>
            )}
            {renderStatusBadge(product.status)}
            <button
              type="button"
              onClick={() => setIsEditModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-primary text-surface rounded-md hover:opacity-90 transition-opacity"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Product</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Main Two-Column Section ────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Column: Product Gallery */}
        <div className="lg:col-span-6 bg-surface border border-border rounded-lg p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="aspect-[4/3] max-h-[360px] w-full rounded-md overflow-hidden border border-border bg-bg flex items-center justify-center p-3">
            {!activeImage || brokenImages.has(selectedImageIndex) ? (
              <div className="flex flex-col items-center justify-center gap-2 text-text-secondary/50">
                <ImageOff className="w-8 h-8" />
                <span className="text-xs">No image available</span>
              </div>
            ) : (
              <img
                src={activeImage.url}
                alt={product.name}
                onError={() => handleImageError(selectedImageIndex)}
                className="w-full h-full object-contain"
              />
            )}
          </div>

          {images.length > 0 && (
            <div className="flex items-center justify-center gap-2 sm:gap-3">
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev === 0 ? images.length - 1 : prev - 1
                    )
                  }
                  aria-label="Previous image"
                  className="w-8 h-8 shrink-0 rounded-full border border-border bg-surface text-text-secondary hover:text-text-main hover:border-primary/50 flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}

              <div className="flex items-center gap-2 overflow-x-auto py-0.5">
                {images.slice(0, 5).map((img, idx) => (
                  <button
                    key={img.publicId || idx}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={`w-16 h-14 sm:w-20 sm:h-16 shrink-0 rounded-md overflow-hidden border bg-bg flex items-center justify-center p-1 transition-colors ${
                      selectedImageIndex === idx
                        ? 'border-primary ring-1 ring-primary'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {brokenImages.has(idx) ? (
                      <ImageOff className="w-4 h-4 text-text-secondary/50" />
                    ) : (
                      <img
                        src={img.url}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        onError={() => handleImageError(idx)}
                        className="w-full h-full object-contain"
                      />
                    )}
                  </button>
                ))}
              </div>

              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev === images.length - 1 ? 0 : prev + 1
                    )
                  }
                  aria-label="Next image"
                  className="w-8 h-8 shrink-0 rounded-full border border-border bg-surface text-text-secondary hover:text-text-main hover:border-primary/50 flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Product Summary */}
        <div className="lg:col-span-6 bg-surface border border-border rounded-lg p-5 sm:p-6 flex flex-col justify-between gap-5">
          {/* Pricing */}
          <div className="pb-4 border-b border-border">
            <span className="text-[11px] uppercase tracking-wider text-text-secondary block mb-1">
              Selling Price
            </span>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="font-serif text-3xl text-text-main font-semibold">
                {formatPrice(product.price)}
              </span>
              {product.mrp !== undefined && product.mrp > product.price && (
                <span className="text-sm text-text-secondary line-through">
                  {formatPrice(product.mrp)}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-primary/15 text-primary border border-primary/20">
                  {discountPercent}% OFF
                </span>
              )}
            </div>
            {product.mrp !== undefined && (
              <p className="text-xs text-text-secondary mt-1">
                MRP: {formatPrice(product.mrp)}
              </p>
            )}
          </div>

          {/* Core Attributes with Icon Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-bg border border-border flex items-center justify-center text-primary shrink-0">
                <LayoutGrid className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] uppercase tracking-wider text-text-secondary block">
                  Category
                </span>
                <span className="text-text-main font-medium break-words">
                  {categoryName || product.categoryId}
                </span>
              </div>
            </div>

            {categorySlug !== 'malai' && categorySlug !== 'malas' && Boolean(product.material) && (
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-bg border border-border flex items-center justify-center text-primary shrink-0">
                  <Gem className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] uppercase tracking-wider text-text-secondary block">
                    Material
                  </span>
                  <span className="text-text-main font-medium">{product.material}</span>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-bg border border-border flex items-center justify-center text-primary shrink-0">
                <Truck className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] uppercase tracking-wider text-text-secondary block mb-1">
                  Fulfilment Type
                </span>
                <AvailabilityBadge fulfilmentType={product.fulfilmentType} size="sm" />
              </div>
            </div>

            {product.fulfilmentType === 'Ready to Ship' ? (
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-bg border border-border flex items-center justify-center text-primary shrink-0">
                  <Package className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] uppercase tracking-wider text-text-secondary block">
                    Stock Quantity
                  </span>
                  <span className="text-text-main font-medium">
                    {product.stockQuantity ?? '—'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-bg border border-border flex items-center justify-center text-primary shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] uppercase tracking-wider text-text-secondary block">
                    Production Time
                  </span>
                  <span className="text-text-main font-medium">
                    {product.productionTime ? `${product.productionTime} days` : '—'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Customisation */}
          <div className="pt-4 border-t border-border flex items-start gap-3 text-sm">
            <div className="w-9 h-9 rounded-full bg-bg border border-border flex items-center justify-center text-primary shrink-0">
              <Settings2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] uppercase tracking-wider text-text-secondary block">
                Customisation
              </span>
              <span className="text-text-main font-medium">
                {product.customisationAvailable ? 'Available' : 'Not Available'}
              </span>
              {product.customisationAvailable && product.customisationDetails && (
                <p className="text-sm text-text-secondary mt-1 leading-relaxed">
                  {product.customisationDetails}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Product Description Card ───────────────────────────── */}
      <div className="bg-surface border border-border rounded-lg">
        <button
          type="button"
          onClick={() => toggleSection('description')}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-4 bg-primary rounded-full" />
            <h2 className="font-serif text-lg font-medium text-text-main">
              Product Description
            </h2>
          </div>
          {openSections.description ? (
            <ChevronUp className="w-4 h-4 text-text-secondary" />
          ) : (
            <ChevronDown className="w-4 h-4 text-text-secondary" />
          )}
        </button>
        {openSections.description && (
          <div className="px-5 pb-4 pt-1">
            <p className="text-sm text-text-main leading-relaxed whitespace-pre-line">
              {product.description || 'No description provided.'}
            </p>
          </div>
        )}
      </div>

      {/* ── Specifications Card ────────────────────────────────── */}
      <div className="bg-surface border border-border rounded-lg">
        <button
          type="button"
          onClick={() => toggleSection('specifications')}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-4 bg-primary rounded-full" />
            <h2 className="font-serif text-lg font-medium text-text-main">
              Specifications
            </h2>
          </div>
          {openSections.specifications ? (
            <ChevronUp className="w-4 h-4 text-text-secondary" />
          ) : (
            <ChevronDown className="w-4 h-4 text-text-secondary" />
          )}
        </button>
        {openSections.specifications && (
          <div className="px-5 pb-4 pt-1">
            {specEntries.length === 0 ? (
              <p className="text-sm text-text-secondary">
                No specifications recorded.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                {specEntries.map(([key, value]) => (
                  <div
                    key={key}
                    className="bg-bg border border-border rounded-md px-3.5 py-2.5 min-w-0"
                  >
                    <span className="text-[11px] uppercase tracking-wider text-text-secondary block truncate">
                      {key}
                    </span>
                    <span className="text-text-main font-medium break-words">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Product Information Card ───────────────────────────── */}
      <div className="bg-surface border border-border rounded-lg">
        <button
          type="button"
          onClick={() => toggleSection('info')}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-4 bg-primary rounded-full" />
            <h2 className="font-serif text-lg font-medium text-text-main">
              Product Information
            </h2>
          </div>
          {openSections.info ? (
            <ChevronUp className="w-4 h-4 text-text-secondary" />
          ) : (
            <ChevronDown className="w-4 h-4 text-text-secondary" />
          )}
        </button>
        {openSections.info && (
          <div className="px-5 pb-4 pt-1">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 text-sm">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-text-secondary block mb-1">
                  Status
                </span>
                {renderStatusBadge(product.status)}
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-text-secondary block mb-1">
                  New Arrival
                </span>
                <span className="text-text-main font-medium">
                  {product.isNew ? 'Yes' : 'No'}
                </span>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-text-secondary block mb-1">
                  Featured
                </span>
                <span className="text-text-main font-medium">
                  {product.isFeatured ? 'Yes' : 'No'}
                </span>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-text-secondary block mb-1">
                  Created
                </span>
                <span className="text-text-secondary">{formatDate(product.createdAt)}</span>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-text-secondary block mb-1">
                  Last Updated
                </span>
                <span className="text-text-secondary">{formatDate(product.updatedAt)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <AddProductModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onAddProduct={() => {}}
        onUpdateProduct={() => {
          setIsEditModalOpen(false);
          void fetchProduct();
        }}
        existingProducts={[]}
        editingProduct={
          {
            id: product.id,
            name: product.name,
            sku: product.sku,
            categoryId: product.categoryId,
            material: product.material ?? 'Gold',
            price: product.price,
            mrp: product.mrp,
            image: product.images?.[0]?.url ?? '',
            secondaryImage: product.images?.[1]?.url,
            images: product.images,
            fulfilmentType: product.fulfilmentType,
            stockQuantity: product.stockQuantity,
            productionTime: product.productionTime,
            customisationAvailable: product.customisationAvailable,
            customisationDetails: product.customisationDetails ?? null,
            status:
              product.status === 'active'
                ? 'Active'
                : product.status === 'inactive'
                ? 'Inactive'
                : 'Draft',
            description: product.description,
            specifications: product.specifications,
            isNew: product.isNew,
            isFeatured: product.isFeatured,
          } satisfies Product
        }
      />
    </div>
  );
};

export default ProductDetailsPage;

