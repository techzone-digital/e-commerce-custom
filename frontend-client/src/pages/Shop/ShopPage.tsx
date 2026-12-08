import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Product,
  CategoryReference,
  ProductMaterial,
  FulfilmentType,
  SortOption,
  PublicProductsQueryParams,
} from '../../features/products/types/product.types';
import {
  categoryService,
  StorefrontCategory,
} from '../../features/categories/services/category.service';
import { productService } from '../../features/products/services/product.service';
import {
  ProductCard,
  ProductFilters,
  CategoryTabs,
  SortAndFilterBar,
  MobileFilterDrawer,
  QuickViewModal,
  ShopHeader,
  EmptyProductState,
} from '../../features/products/components';

const PAGE_LIMIT = 12;
const DEFAULT_MIN_PRICE = 0;
const DEFAULT_MAX_PRICE = 200000;

export const ShopPage: React.FC = () => {
  // ── Filter, Sort & Pagination State ───────────────────────────────
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedMaterials, setSelectedMaterials] = useState<ProductMaterial[]>([]);
  const [selectedFulfilmentTypes, setSelectedFulfilmentTypes] = useState<FulfilmentType[]>([]);
  const [customisableOnly, setCustomisableOnly] = useState<boolean>(false);
  const [sort, setSort] = useState<SortOption>('featured');
  const [page, setPage] = useState<number>(1);
  const [priceRange, setPriceRange] = useState<[number, number]>([
    DEFAULT_MIN_PRICE,
    DEFAULT_MAX_PRICE,
  ]);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [desktopGridCols, setDesktopGridCols] = useState<3 | 4>(3);

  // ── API Data State ────────────────────────────────────────────────
  const [fetchedCategories, setFetchedCategories] = useState<StorefrontCategory[]>([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState<boolean>(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const absoluteMinPrice = DEFAULT_MIN_PRICE;
  const absoluteMaxPrice = DEFAULT_MAX_PRICE;

  useEffect(() => {
    let isMounted = true;
    categoryService
      .getActiveCategories()
      .then((data) => {
        if (isMounted) {
          setFetchedCategories(data.filter((c) => c.status !== 'inactive'));
          setCategoriesLoaded(true);
        }
      })
      .catch(() => {
        if (isMounted) {
          setCategoriesLoaded(true);
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const categories = useMemo<CategoryReference[]>(() => {
    return [
      { id: 'all', name: 'All Jewellery' },
      ...fetchedCategories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        status: c.status,
      })),
    ];
  }, [fetchedCategories]);

  const categoryParam = searchParams.get('category');
  const selectedCategory = useMemo(() => {
    if (!categoryParam) return 'all';
    const matched = categories.find(
      (c) => c.id === categoryParam || c.slug === categoryParam
    );
    return matched ? matched.id : 'all';
  }, [categoryParam, categories]);

  const handleSelectCategory = (categoryId: string) => {
    const next = new URLSearchParams(searchParams);
    if (categoryId === 'all') {
      next.delete('category');
    } else {
      next.set('category', categoryId);
    }
    setSearchParams(next, { replace: true });
    setPage(1);
  };

  const productCountPerCategory = useMemo(() => {
    const counts: Record<string, number> = {
      all: fetchedCategories.reduce((sum, c) => sum + (c.productCount ?? 0), 0),
    };
    fetchedCategories.forEach((cat) => {
      counts[cat.id] = cat.productCount ?? 0;
    });
    return counts;
  }, [fetchedCategories]);

  const requiresClientMultiFilter =
    selectedMaterials.length > 1 || selectedFulfilmentTypes.length > 1;

  const fetchProducts = useCallback(async () => {
    if (!categoriesLoaded) return;
    setIsLoading(true);
    setError(null);

    try {
      const params: PublicProductsQueryParams = {
        page: requiresClientMultiFilter ? 1 : page,
        limit: requiresClientMultiFilter ? 100 : PAGE_LIMIT,
        sort: sort === 'featured' ? 'newest' : sort,
      };

      if (sort === 'featured') {
        params.isFeatured = true;
      }
      if (selectedCategory !== 'all') {
        params.categoryId = selectedCategory;
      }
      if (selectedMaterials.length === 1) {
        params.material = selectedMaterials[0];
      }
      if (selectedFulfilmentTypes.length === 1) {
        params.fulfilmentType = selectedFulfilmentTypes[0];
      }
      if (customisableOnly) {
        params.customisationAvailable = true;
      }
      if (priceRange[0] > absoluteMinPrice) {
        params.minPrice = priceRange[0];
      }
      if (priceRange[1] < absoluteMaxPrice) {
        params.maxPrice = priceRange[1];
      }

      const result = await productService.getProducts(params);

      const categoryMap = new Map(fetchedCategories.map((c) => [c.id, c.name]));
      const enriched = result.products.map((p) => ({
        ...p,
        categoryName: p.categoryName ?? categoryMap.get(p.categoryId) ?? '',
      }));

      if (requiresClientMultiFilter) {
        const filtered = enriched.filter((p) => {
          if (
            selectedMaterials.length > 0 &&
            !selectedMaterials.includes(p.material)
          ) {
            return false;
          }
          if (
            selectedFulfilmentTypes.length > 0 &&
            !selectedFulfilmentTypes.includes(p.fulfilmentType)
          ) {
            return false;
          }
          return true;
        });
        const computedTotalPages = Math.max(1, Math.ceil(filtered.length / PAGE_LIMIT));
        const start = (page - 1) * PAGE_LIMIT;
        setProducts(filtered.slice(start, start + PAGE_LIMIT));
        setTotalProducts(filtered.length);
        setTotalPages(computedTotalPages);
      } else {
        setProducts(enriched);
        setTotalProducts(result.pagination.total);
        setTotalPages(Math.max(1, result.pagination.totalPages));
      }
    } catch {
      setError('Unable to load products right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [
    categoriesLoaded,
    requiresClientMultiFilter,
    page,
    sort,
    selectedCategory,
    selectedMaterials,
    selectedFulfilmentTypes,
    customisableOnly,
    priceRange,
    absoluteMinPrice,
    absoluteMaxPrice,
    fetchedCategories,
  ]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  // ── Filter Toggling Handlers ──────────────────────────────────────
  const handleToggleMaterial = (mat: ProductMaterial) => {
    setSelectedMaterials((prev) =>
      prev.includes(mat) ? prev.filter((m) => m !== mat) : [...prev, mat]
    );
    setPage(1);
  };

  const handleToggleFulfilmentType = (type: FulfilmentType) => {
    setSelectedFulfilmentTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
    setPage(1);
  };

  const handleToggleCustomisableOnly = () => {
    setCustomisableOnly((prev) => !prev);
    setPage(1);
  };

  const handlePriceChange = (range: [number, number]) => {
    setPriceRange(range);
    setPage(1);
  };

  const handleSortChange = (nextSort: SortOption) => {
    setSort(nextSort);
    setPage(1);
  };

  const handleClearAllFilters = () => {
    handleSelectCategory('all');
    setSelectedMaterials([]);
    setSelectedFulfilmentTypes([]);
    setCustomisableOnly(false);
    setPriceRange([absoluteMinPrice, absoluteMaxPrice]);
    setSort('featured');
    setPage(1);
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedMaterials.length > 0 ||
    selectedFulfilmentTypes.length > 0 ||
    customisableOnly ||
    priceRange[0] !== absoluteMinPrice ||
    priceRange[1] !== absoluteMaxPrice;

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    selectedMaterials.length +
    selectedFulfilmentTypes.length +
    (customisableOnly ? 1 : 0) +
    (priceRange[1] !== absoluteMaxPrice || priceRange[0] !== absoluteMinPrice ? 1 : 0);

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  };

  return (
    <div className="bg-bg text-text-main min-h-screen">
      {/* Shop Header */}
      <ShopHeader totalCount={totalProducts} />

      {/* Category Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CategoryTabs
          activeCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
          categories={categories}
          productCountPerCategory={productCountPerCategory}
        />
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="lg:grid lg:grid-cols-12 lg:gap-10 items-start">

          {/* Desktop Sidebar */}
          <aside
            className="hidden lg:block lg:col-span-3 sticky top-28"
            aria-label="Product filters"
          >
            <div className="bg-surface/60 border border-border/50 p-6 backdrop-blur-sm">
              <ProductFilters
                selectedCategory={selectedCategory}
                onSelectCategory={handleSelectCategory}
                selectedMaterials={selectedMaterials}
                onToggleMaterial={handleToggleMaterial}
                selectedFulfilmentTypes={selectedFulfilmentTypes}
                onToggleFulfilmentType={handleToggleFulfilmentType}
                customisableOnly={customisableOnly}
                onToggleCustomisableOnly={handleToggleCustomisableOnly}
                minPrice={absoluteMinPrice}
                maxPrice={absoluteMaxPrice}
                priceRange={priceRange}
                onPriceChange={handlePriceChange}
                onClearFilters={handleClearAllFilters}
                hasActiveFilters={hasActiveFilters}
                productCountPerCategory={productCountPerCategory}
              />
            </div>
          </aside>

          {/* Main Product Area */}
          <main className="lg:col-span-9 flex flex-col">
            {/* Sort & Filter Bar */}
            <SortAndFilterBar
              totalCount={totalProducts}
              filteredCount={totalProducts}
              sort={sort}
              onSortChange={handleSortChange}
              onOpenMobileFilter={() => setIsMobileDrawerOpen(true)}
              activeFilterCount={activeFilterCount}
              gridCols={desktopGridCols}
              onToggleGridCols={setDesktopGridCols}
            />

            {/* Active Filter Pills */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mb-6">
                <span className="text-[9px] uppercase tracking-[0.25em] text-text-secondary/70 font-sans">
                  Filters:
                </span>

                {selectedCategory !== 'all' && (
                  <button
                    type="button"
                    onClick={() => handleSelectCategory('all')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] bg-primary/[0.08] border border-primary/25 text-primary hover:bg-primary/[0.15] transition-colors font-sans tracking-wide"
                  >
                    <span>{categories.find((c) => c.id === selectedCategory)?.name ?? selectedCategory}</span>
                    <span className="text-xs leading-none opacity-70">×</span>
                  </button>
                )}

                {selectedMaterials.map((mat) => (
                  <button
                    key={mat}
                    type="button"
                    onClick={() => handleToggleMaterial(mat)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] bg-bg border border-border text-text-secondary hover:border-primary/50 hover:text-text-main transition-colors font-sans tracking-wide"
                  >
                    <span>{mat}</span>
                    <span className="text-xs leading-none opacity-70">×</span>
                  </button>
                ))}

                {selectedFulfilmentTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleToggleFulfilmentType(type)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] bg-bg border border-border text-text-secondary hover:border-primary/50 hover:text-text-main transition-colors font-sans tracking-wide"
                  >
                    <span>{type}</span>
                    <span className="text-xs leading-none opacity-70">×</span>
                  </button>
                ))}

                {customisableOnly && (
                  <button
                    type="button"
                    onClick={handleToggleCustomisableOnly}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] bg-bg border border-border text-text-secondary hover:border-primary/50 hover:text-text-main transition-colors font-sans tracking-wide"
                  >
                    <span>Customisable Only</span>
                    <span className="text-xs leading-none opacity-70">×</span>
                  </button>
                )}

                {(priceRange[1] !== absoluteMaxPrice || priceRange[0] !== absoluteMinPrice) && (
                  <button
                    type="button"
                    onClick={() => setPriceRange([absoluteMinPrice, absoluteMaxPrice])}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] bg-bg border border-border text-text-secondary hover:border-primary/50 hover:text-text-main transition-colors font-sans tracking-wide"
                  >
                    <span>Under ₹{priceRange[1].toLocaleString('en-IN')}</span>
                    <span className="text-xs leading-none opacity-70">×</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleClearAllFilters}
                  className="text-[9px] uppercase tracking-[0.2em] text-text-secondary/60 hover:text-primary transition-colors font-sans ml-1"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Product Grid, Loading, Error, or Empty State */}
            {isLoading ? (
              <div
                className={`grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5 ${
                  desktopGridCols === 4
                    ? 'sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
                    : 'sm:grid-cols-2 md:grid-cols-3'
                }`}
              >
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-surface border border-border rounded-xl overflow-hidden animate-pulse"
                  >
                    <div className="aspect-square bg-bg" />
                    <div className="p-4 space-y-2">
                      <div className="h-3 w-1/3 bg-bg rounded" />
                      <div className="h-4 w-3/4 bg-bg rounded" />
                      <div className="h-3 w-1/4 bg-bg rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="rounded-xl border border-border bg-surface p-8 text-center">
                <p className="text-sm text-text-secondary mb-4">{error}</p>
                <button
                  type="button"
                  onClick={() => void fetchProducts()}
                  className="inline-flex items-center px-4 py-2 text-xs uppercase tracking-widest font-medium bg-primary text-surface rounded-lg hover:opacity-90 transition-opacity"
                >
                  Retry
                </button>
              </div>
            ) : products.length === 0 ? (
              <EmptyProductState onClearFilters={handleClearAllFilters} />
            ) : (
              <>
                <div
                  className={`grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5 ${
                    desktopGridCols === 4
                      ? 'sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
                      : 'sm:grid-cols-2 md:grid-cols-3'
                  }`}
                >
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onQuickView={(p) => setQuickViewProduct(p)}
                      onToggleWishlist={handleToggleWishlist}
                      isWishlisted={wishlistIds.has(product.id)}
                    />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-between border-t border-border/60 mt-8 pt-6 font-sans">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="px-4 py-2 text-xs uppercase tracking-widest border border-border bg-surface text-text-main hover:border-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Previous
                    </button>
                    <span className="text-xs text-text-secondary">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="px-4 py-2 text-xs uppercase tracking-widest border border-border bg-surface text-text-main hover:border-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <MobileFilterDrawer
        isOpen={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        selectedMaterials={selectedMaterials}
        onToggleMaterial={handleToggleMaterial}
        selectedFulfilmentTypes={selectedFulfilmentTypes}
        onToggleFulfilmentType={handleToggleFulfilmentType}
        customisableOnly={customisableOnly}
        onToggleCustomisableOnly={handleToggleCustomisableOnly}
        minPrice={absoluteMinPrice}
        maxPrice={absoluteMaxPrice}
        priceRange={priceRange}
        onPriceChange={handlePriceChange}
        onClearFilters={handleClearAllFilters}
        hasActiveFilters={hasActiveFilters}
        resultCount={totalProducts}
        productCountPerCategory={productCountPerCategory}
      />

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        isWishlisted={quickViewProduct ? wishlistIds.has(quickViewProduct.id) : false}
        onToggleWishlist={handleToggleWishlist}
      />
    </div>
  );
};

export default ShopPage;
