import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Product,
  CategoryReference,
  ProductMaterial,
  FulfilmentType,
  SortOption,
} from '../../features/products/types/product.types';
import { MOCK_PRODUCTS } from '../../features/products/data/mockProducts';
import { MOCK_CATEGORIES } from '../../features/categories/data/mockCategories';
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

export const ShopPage: React.FC = () => {
  // ── Filter & Sort State ───────────────────────────────────────────
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedMaterials, setSelectedMaterials] = useState<ProductMaterial[]>([]);
  const [selectedFulfilmentTypes, setSelectedFulfilmentTypes] = useState<FulfilmentType[]>([]);
  const [customisableOnly, setCustomisableOnly] = useState<boolean>(false);
  const [sort, setSort] = useState<SortOption>('featured');
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [desktopGridCols, setDesktopGridCols] = useState<3 | 4>(3);

  // Only expose Active products to customers
  const activeProducts = useMemo(
    () => MOCK_PRODUCTS.filter((p) => p.status === 'Active'),
    []
  );

  // Price range boundaries from active dataset
  const { absoluteMinPrice, absoluteMaxPrice } = useMemo(() => {
    const prices = activeProducts.map((p) => p.price);
    if (prices.length === 0) {
      return { absoluteMinPrice: 0, absoluteMaxPrice: 0 };
    }
    return {
      absoluteMinPrice: Math.min(...prices),
      absoluteMaxPrice: Math.max(...prices),
    };
  }, [activeProducts]);

  const [priceRange, setPriceRange] = useState<[number, number]>([
    absoluteMinPrice,
    absoluteMaxPrice,
  ]);

  // Use shared active categories (independent of product count)
  const categories = useMemo<CategoryReference[]>(() => {
    const activeCategories: CategoryReference[] = MOCK_CATEGORIES.filter(
      (c) => c.status === 'active'
    ).map((c) => ({
      id: c.id,
      name: c.name,
      status: c.status,
    }));
    return [{ id: 'all', name: 'All Jewellery' }, ...activeCategories];
  }, []);

  const categoryParam = searchParams.get('category');
  const selectedCategory =
    categoryParam && categories.some((c) => c.id === categoryParam)
      ? categoryParam
      : 'all';

  const handleSelectCategory = (categoryId: string) => {
    const next = new URLSearchParams(searchParams);
    if (categoryId === 'all') {
      next.delete('category');
    } else {
      next.set('category', categoryId);
    }
    setSearchParams(next, { replace: true });
  };

  // Count items per category across active catalog
  const productCountPerCategory = useMemo(() => {
    const counts: Record<string, number> = {
      all: activeProducts.length,
    };
    categories.forEach((cat) => {
      if (cat.id !== 'all') {
        counts[cat.id] = activeProducts.filter((p) => p.categoryId === cat.id).length;
      }
    });
    return counts;
  }, [activeProducts, categories]);

  // ── Filter Toggling Handlers ──────────────────────────────────────
  const handleToggleMaterial = (mat: ProductMaterial) => {
    setSelectedMaterials((prev) =>
      prev.includes(mat) ? prev.filter((m) => m !== mat) : [...prev, mat]
    );
  };

  const handleToggleFulfilmentType = (type: FulfilmentType) => {
    setSelectedFulfilmentTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleToggleCustomisableOnly = () => {
    setCustomisableOnly((prev) => !prev);
  };

  const handleClearAllFilters = () => {
    handleSelectCategory('all');
    setSelectedMaterials([]);
    setSelectedFulfilmentTypes([]);
    setCustomisableOnly(false);
    setPriceRange([absoluteMinPrice, absoluteMaxPrice]);
    setSort('featured');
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

  // ── Filter & Sort Execution ───────────────────────────────────────
  const filteredAndSortedProducts = useMemo(() => {
    return activeProducts.filter((product) => {
      if (selectedCategory !== 'all' && product.categoryId !== selectedCategory) {
        return false;
      }
      if (selectedMaterials.length > 0 && !selectedMaterials.includes(product.material)) {
        return false;
      }
      if (selectedFulfilmentTypes.length > 0 && !selectedFulfilmentTypes.includes(product.fulfilmentType)) {
        return false;
      }
      if (customisableOnly && !product.customisationAvailable) {
        return false;
      }
      if (product.price < priceRange[0] || product.price > priceRange[1]) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      switch (sort) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'newest':
          return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
        case 'featured':
        default:
          return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      }
    });
  }, [activeProducts, selectedCategory, selectedMaterials, selectedFulfilmentTypes, customisableOnly, priceRange, sort]);

  return (
    <div className="bg-bg text-text-main min-h-screen">
      {/* Shop Header */}
      <ShopHeader totalCount={activeProducts.length} />

      {/* Category Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CategoryTabs
          activeCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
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
                onPriceChange={setPriceRange}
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
              totalCount={MOCK_PRODUCTS.length}
              filteredCount={filteredAndSortedProducts.length}
              sort={sort}
              onSortChange={setSort}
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
                    <span>{type === 'ready_to_ship' ? 'Ready to Ship' : 'Made to Order'}</span>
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

            {/* Product Grid or Empty State */}
            {filteredAndSortedProducts.length === 0 ? (
              <EmptyProductState onClearFilters={handleClearAllFilters} />
            ) : (
              <div
                className={`grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5 ${
                  desktopGridCols === 4
                    ? 'sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
                    : 'sm:grid-cols-2 md:grid-cols-3'
                }`}
              >
                {filteredAndSortedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={(p) => setQuickViewProduct(p)}
                    onToggleWishlist={handleToggleWishlist}
                    isWishlisted={wishlistIds.has(product.id)}
                  />
                ))}
              </div>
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
        onPriceChange={setPriceRange}
        onClearFilters={handleClearAllFilters}
        hasActiveFilters={hasActiveFilters}
        resultCount={filteredAndSortedProducts.length}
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
