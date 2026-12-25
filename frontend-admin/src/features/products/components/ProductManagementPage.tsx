import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { DeleteConfirmationModal } from '@/components/common/DeleteConfirmationModal';
import {
  Plus,
  Package,
  CheckCircle2,
  XCircle,
  FileEdit,
  Eye,
  Pencil,
  Trash2,
  ImageOff,
  Search,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  ApiProduct,
  BackendProductStatus,
  FulfilmentType,
  GetProductsQueryParams,
  Product,
  ProductCategory,
  ProductPagination,
  ProductStatus,
} from '../types/product.types';
import { productService } from '../services/product.service';
import { categoryService } from '../../categories/services/category.service';
import { Category } from '../../categories/types/category.types';
import { AvailabilityBadge } from './AvailabilityBadge';
import { AddProductModal } from './AddProductModal';

const ITEMS_PER_PAGE = 5;

const STATUS_FROM_BACKEND: Record<BackendProductStatus, ProductStatus> = {
  active: 'Active',
  inactive: 'Inactive',
  draft: 'Draft',
};

const mapApiProductToUi = (
  apiProduct: ApiProduct,
  categoryNameMap: Map<string, string>
): Product => ({
  id: apiProduct.id,
  sku: apiProduct.sku,
  name: apiProduct.name,
  categoryId: apiProduct.categoryId,
  categoryName: categoryNameMap.get(apiProduct.categoryId) ?? apiProduct.categoryId,
  material: apiProduct.material,
  price: apiProduct.price,
  mrp: apiProduct.mrp,
  image: apiProduct.images[0]?.url ?? '',
  secondaryImage: apiProduct.images[1]?.url,
  images: apiProduct.images,
  fulfilmentType: apiProduct.fulfilmentType,
  stockQuantity: apiProduct.stockQuantity,
  productionTime: apiProduct.productionTime,
  customisationAvailable: apiProduct.customisationAvailable,
  customisationDetails: apiProduct.customisationDetails,
  status: STATUS_FROM_BACKEND[apiProduct.status] ?? 'Draft',
  isNew: apiProduct.isNew,
  isFeatured: apiProduct.isFeatured,
  description: apiProduct.description,
  specifications: apiProduct.specifications,
  createdAt: apiProduct.createdAt,
});

const formatCreatedAt = (dateStr?: string): string => {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const ProductManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<ProductPagination>({
    total: 0,
    page: 1,
    limit: ITEMS_PER_PAGE,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [brokenImageIds, setBrokenImageIds] = useState<Set<string>>(new Set());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | Exclude<ProductCategory, 'All Jewellery'>
  >('All');
  const [selectedFulfilment, setSelectedFulfilment] = useState<
    'All' | FulfilmentType
  >('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | ProductStatus>(
    'All'
  );
  const [customisableOnly, setCustomisableOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let isMounted = true;
    categoryService
      .getAllCategories()
      .then((res) => {
        if (isMounted && res.success && res.data?.categories) {
          setCategories(res.data.categories);
        }
      })
      .catch(() => {
        // Non-blocking: categoryId fallback will be used if categories fail to load
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((cat) => map.set(cat.id, cat.name));
    return map;
  }, [categories]);

  const categoryOptions = useMemo(() => {
    if (categories.length > 0) {
      return categories.map((cat) => ({ id: cat.id, name: cat.name }));
    }
    return Array.from(
      products.reduce((map, p) => {
        if (!map.has(p.categoryId)) {
          map.set(p.categoryId, {
            id: p.categoryId,
            name: p.categoryName ?? p.categoryId,
          });
        }
        return map;
      }, new Map<string, { id: string; name: string }>()).values()
    );
  }, [categories, products]);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params: GetProductsQueryParams = {
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      };
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
      if (selectedCategory !== 'All') {
        params.categoryId = selectedCategory;
      }
      if (selectedFulfilment !== 'All') {
        params.fulfilmentType = selectedFulfilment;
      }
      if (selectedStatus !== 'All') {
        params.status = selectedStatus.toLowerCase() as BackendProductStatus;
      }

      const response = await productService.getAllProducts(params);
      if (response.success && response.data) {
        const mapped = response.data.products.map((p) =>
          mapApiProductToUi(p, categoryNameMap)
        );
        setProducts(mapped);
        setPagination(response.data.pagination);
      } else {
        setError(response.message || 'Failed to load products.');
      }
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        (err instanceof Error ? err.message : 'Failed to load products.');
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [
    currentPage,
    searchQuery,
    selectedCategory,
    selectedFulfilment,
    selectedStatus,
    categoryNameMap,
  ]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const summary = useMemo(() => {
    const total = pagination.total;
    const active = products.filter((p) => p.status === 'Active').length;
    const inactive = products.filter((p) => p.status === 'Inactive').length;
    const draft = products.filter((p) => p.status === 'Draft').length;
    return { total, active, inactive, draft };
  }, [pagination.total, products]);

  const filteredProducts = useMemo(() => {
    if (!customisableOnly) return products;
    return products.filter((product) => product.customisationAvailable);
  }, [products, customisableOnly]);

  const totalPages = Math.max(1, pagination.totalPages);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedFulfilment, selectedStatus, customisableOnly]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedProducts = filteredProducts;

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedFulfilment !== 'All' ||
    selectedStatus !== 'All' ||
    customisableOnly;

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedFulfilment('All');
    setSelectedStatus('All');
    setCustomisableOnly(false);
  };

  const handleAddProduct = (_newProduct: Product) => {
    setCurrentPage(1);
    fetchProducts();
  };

  const handleUpdateProduct = (_updatedProduct: Product) => {
    fetchProducts();
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct || isDeleting) return;

    setIsDeleting(true);
    setError(null);
    try {
      const response = await productService.deleteProduct(deletingProduct.id);
      if (!response.success) {
        setError(response.message || 'Failed to delete product.');
        return;
      }
      setDeletingProduct(null);
      await fetchProducts();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err instanceof Error ? err.message : 'Failed to delete product.');
      setError(message);
      setDeletingProduct(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleImageError = (id: string) => {
    setBrokenImageIds((prev) => new Set(prev).add(id));
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);

  const renderStatusBadge = (status: ProductStatus) => {
    if (status === 'Active') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Active
        </span>
      );
    }
    if (status === 'Inactive') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border border-zinc-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
          Inactive
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        Draft
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* ── Page Header ────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl text-text-main font-normal">
            Products
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Manage your handcrafted jewellery catalog and fulfilment settings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-primary text-surface text-xs font-medium tracking-wide hover:bg-primary/90 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* ── Summary Cards ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-surface border border-border rounded-lg p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-text-secondary mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">
              Total Products
            </span>
            <Package className="w-4 h-4 text-primary" />
          </div>
          <div className="font-serif text-2xl text-text-main font-semibold">
            {summary.total}
          </div>
          <p className="text-[11px] text-text-secondary mt-2">
            All catalog items
          </p>
        </div>

        <div className="bg-surface border border-border rounded-lg p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-text-secondary mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">
              Active Products
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="font-serif text-2xl text-text-main font-semibold">
            {summary.active}
          </div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-2">
            Visible in store
          </p>
        </div>

        <div className="bg-surface border border-border rounded-lg p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-text-secondary mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">
              Inactive Products
            </span>
            <XCircle className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="font-serif text-2xl text-text-main font-semibold">
            {summary.inactive}
          </div>
          <p className="text-[11px] text-text-secondary mt-2">
            Hidden from store
          </p>
        </div>

        <div className="bg-surface border border-border rounded-lg p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-text-secondary mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">
              Draft Products
            </span>
            <FileEdit className="w-4 h-4 text-amber-500" />
          </div>
          <div className="font-serif text-2xl text-text-main font-semibold">
            {summary.draft}
          </div>
          <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-2">
            Pending publish
          </p>
        </div>
      </div>

      {/* ── Search & Filters ───────────────────────────────────── */}
      <div className="bg-surface border border-border rounded-lg p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative w-full flex-1 min-w-0">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product name or SKU..."
              aria-label="Search products by name or SKU"
              className="w-full min-w-0 h-10 pl-9 pr-9 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-text-secondary hover:text-text-main transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-md border border-border text-xs text-text-secondary hover:text-text-main hover:bg-bg transition-colors whitespace-nowrap w-full sm:w-auto shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={selectedCategory}
            onChange={(e) =>
              setSelectedCategory(
                e.target.value as 'All' | Exclude<ProductCategory, 'All Jewellery'>
              )
            }
            aria-label="Filter by category"
            className="w-full min-w-0 h-10 px-3 text-xs bg-bg border border-border rounded-md text-text-main focus:outline-none focus:border-primary transition-colors"
          >
            <option value="All">All Categories</option>
            {categoryOptions.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={selectedFulfilment}
            onChange={(e) =>
              setSelectedFulfilment(
                e.target.value as 'All' | FulfilmentType
              )
            }
            aria-label="Filter by fulfilment type"
            className="w-full min-w-0 h-10 px-3 text-xs bg-bg border border-border rounded-md text-text-main focus:outline-none focus:border-primary transition-colors"
          >
            <option value="All">All Fulfilment Types</option>
            <option value="Ready to Ship">Ready to Ship</option>
            <option value="Made to Order">Made to Order</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) =>
              setSelectedStatus(e.target.value as 'All' | ProductStatus)
            }
            aria-label="Filter by visibility status"
            className="w-full min-w-0 h-10 px-3 text-xs bg-bg border border-border rounded-md text-text-main focus:outline-none focus:border-primary transition-colors"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Draft">Draft</option>
          </select>

          <label className="inline-flex items-center gap-2 w-full min-w-0 h-10 px-3 text-xs bg-bg border border-border rounded-md text-text-main cursor-pointer select-none">
            <input
              type="checkbox"
              checked={customisableOnly}
              onChange={(e) => setCustomisableOnly(e.target.checked)}
              className="rounded border-border text-primary focus:ring-primary"
            />
            <span className="truncate">Customisable Only</span>
          </label>
        </div>
      </div>

      {/* ── Products Table & Cards Container ───────────────────── */}
      <div className="bg-surface border border-border rounded-lg overflow-hidden">
        {isLoading ? (
          <div className="py-16 px-4 text-center flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
            <p className="text-xs text-text-secondary">Loading products...</p>
          </div>
        ) : error ? (
          <div className="py-16 px-4 text-center flex flex-col items-center justify-center gap-3">
            <AlertCircle className="w-6 h-6 text-red-500" />
            <p className="text-sm text-text-main font-medium">
              Unable to load products
            </p>
            <p className="text-xs text-text-secondary max-w-md">{error}</p>
            <button
              type="button"
              onClick={fetchProducts}
              className="mt-1 px-4 py-2 rounded-md bg-primary text-surface text-xs font-medium hover:bg-primary/90 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
        {/* ── Desktop Table ──────────────────────────────────────── */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-bg/50 text-[11px] uppercase tracking-wider text-text-secondary">
                <th className="py-3.5 px-4 font-semibold">Product</th>
                <th className="py-3.5 px-4 font-semibold">SKU</th>
                <th className="py-3.5 px-4 font-semibold">Category</th>
                <th className="py-3.5 px-4 font-semibold">Price</th>
                <th className="py-3.5 px-4 font-semibold">Fulfilment</th>
                <th className="py-3.5 px-4 font-semibold">Stock</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold">Created At</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 px-4 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Package className="w-8 h-8 text-text-secondary/50" />
                      <p className="text-sm font-medium text-text-main">
                        No products match your filters
                      </p>
                      <p className="text-xs text-text-secondary">
                        Try adjusting your search or filter criteria.
                      </p>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={handleClearFilters}
                          className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md border border-border text-xs text-text-main hover:bg-bg transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Clear Filters</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((product) => {
                const isBroken = brokenImageIds.has(product.id);
                return (
                  <tr
                    key={product.id}
                    className="hover:bg-bg/40 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-md overflow-hidden border border-border bg-bg flex-shrink-0 flex items-center justify-center">
                          {isBroken ? (
                            <ImageOff className="w-4 h-4 text-text-secondary" />
                          ) : (
                            <img
                              src={product.image}
                              alt={product.name}
                              onError={() => handleImageError(product.id)}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <span className="font-medium text-text-main line-clamp-2 max-w-[220px]">
                          {product.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-text-secondary whitespace-nowrap">
                      {product.sku}
                    </td>
                    <td className="py-3.5 px-4 text-text-secondary whitespace-nowrap">
                      {product.categoryName ?? product.categoryId}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-text-main whitespace-nowrap">
                      {formatPrice(product.price)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex flex-col items-start gap-1">
                        <AvailabilityBadge fulfilmentType={product.fulfilmentType} size="sm" />
                        {product.customisationAvailable && (
                          <span className="text-[10px] text-primary font-medium">
                            Customisable
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-text-secondary whitespace-nowrap">
                      {product.stockQuantity === null ? '—' : product.stockQuantity}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {renderStatusBadge(product.status)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-text-secondary whitespace-nowrap">
                      {formatCreatedAt(product.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/products/${product.id}`)}
                          aria-label={`View Details for ${product.name}`}
                          title="View Details"
                          className="p-1.5 rounded-md border border-border text-text-secondary hover:text-primary hover:border-primary/40 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProduct(product)}
                          aria-label={`Edit ${product.name}`}
                          className="p-1.5 rounded-md border border-border text-text-secondary hover:text-primary hover:border-primary/40 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingProduct(product)}
                          aria-label={`Delete ${product.name}`}
                          className="p-1.5 rounded-md border border-border text-text-secondary hover:text-red-500 hover:border-red-500/40 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Mobile Cards ───────────────────────────────────────── */}
        <div className="md:hidden divide-y divide-border">
          {filteredProducts.length === 0 ? (
            <div className="p-8 text-center">
            <div className="flex flex-col items-center justify-center gap-2">
              <Package className="w-8 h-8 text-text-secondary/50" />
              <p className="text-sm font-medium text-text-main">
                No products match your filters
              </p>
              <p className="text-xs text-text-secondary">
                Try adjusting your search or filter criteria.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md border border-border text-xs text-text-main hover:bg-bg transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          paginatedProducts.map((product) => {
          const isBroken = brokenImageIds.has(product.id);
          return (
            <div
              key={product.id}
              className="p-4 space-y-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-md overflow-hidden border border-border bg-bg flex-shrink-0 flex items-center justify-center">
                  {isBroken ? (
                    <ImageOff className="w-4 h-4 text-text-secondary" />
                  ) : (
                    <img
                      src={product.image}
                      alt={product.name}
                      onError={() => handleImageError(product.id)}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-medium text-text-main line-clamp-2">
                    {product.name}
                  </h3>
                  <p className="font-mono text-[11px] text-text-secondary mt-0.5">
                    {product.sku}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  {renderStatusBadge(product.status)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border text-xs">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-text-secondary block">
                    Category
                  </span>
                  <span className="text-text-main">{product.categoryName ?? product.categoryId}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-text-secondary block">
                    Price
                  </span>
                  <span className="font-medium text-text-main">
                    {formatPrice(product.price)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-text-secondary block">
                    Stock
                  </span>
                  <span className="text-text-main">
                    {product.stockQuantity === null ? '—' : product.stockQuantity}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-text-secondary block mb-1">
                    Fulfilment
                  </span>
                  <AvailabilityBadge fulfilmentType={product.fulfilmentType} size="sm" />
                  {product.customisationAvailable && (
                    <span className="text-[10px] text-primary font-medium block mt-1">
                      Customisable
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => navigate(`/admin/products/${product.id}`)}
                  aria-label={`View Details for ${product.name}`}
                  title="View Details"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border text-xs text-text-secondary hover:text-primary hover:border-primary/40 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProduct(product)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border text-xs text-text-secondary hover:text-primary hover:border-primary/40 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingProduct(product)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border text-xs text-text-secondary hover:text-red-500 hover:border-red-500/40 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          );
        })
        )}
        </div>

        {/* ── Pagination ─────────────────────────────────────────── */}
        {pagination.total > 0 && (
          <div className="border-t border-border px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-bg/40">
            <p className="text-xs text-text-secondary">
              Page <span className="font-medium text-text-main">{currentPage}</span> of{' '}
              <span className="font-medium text-text-main">{totalPages}</span> &middot;{' '}
              <span className="font-medium text-text-main">{pagination.total}</span>{' '}
              {pagination.total === 1 ? 'product' : 'products'}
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
        )}
          </>
        )}
      </div>

      {/* ── Add / Edit Product Modal ───────────────────────────── */}
      <AddProductModal
        isOpen={isAddModalOpen || Boolean(editingProduct)}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingProduct(null);
        }}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        existingProducts={products}
        editingProduct={editingProduct}
      />

      {/* ── Delete Product Confirmation Modal ──────────────────── */}
      <DeleteConfirmationModal
        isOpen={Boolean(deletingProduct)}
        onClose={() => {
          if (!isDeleting) setDeletingProduct(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Product?"
        itemName={deletingProduct?.name ?? ''}
        description="This action will remove the product from the product listing."
        isDeleteDisabled={isDeleting}
        confirmLabel={isDeleting ? 'Deleting...' : 'Delete Product'}
      />
    </div>
  );
};

export default ProductManagementPage;

