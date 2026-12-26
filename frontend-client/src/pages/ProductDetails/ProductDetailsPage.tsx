import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Gem,
  Loader2,
  Palette,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { AxiosError } from 'axios';
import { productService } from '../../features/products/services/product.service';
import { categoryService } from '../../features/categories/services/category.service';
import { Product } from '../../features/products/types/product.types';
import { AvailabilityBadge } from '../../features/products/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addGuestCartItem, addToCart } from '@/features/cart/slices/cartSlice';

const formatPrice = (price: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);

export const ProductDetailsPage: React.FC = () => {
  const { identifier } = useParams<{ identifier: string }>();
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const { isUpdating: isCartUpdating } = useAppSelector((state) => state.cart);

  const [product, setProduct] = useState<Product | null>(null);
  const [categoryName, setCategoryName] = useState<string>('');
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isNotFound, setIsNotFound] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [cartFeedback, setCartFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fetchProductDetails = useCallback(async () => {
    if (!identifier) {
      setIsNotFound(true);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setIsNotFound(false);
    setError(null);
    setSelectedImageIndex(0);

    try {
      const [fetchedProduct, categories] = await Promise.all([
        productService.getProductByIdOrSlug(identifier),
        categoryService.getActiveCategories().catch(() => []),
      ]);

      setProduct(fetchedProduct);
      const matchedCategory = categories.find(
        (c) => c.id === fetchedProduct.categoryId
      );
      setCategoryName(
        fetchedProduct.categoryName || matchedCategory?.name || ''
      );
    } catch (err) {
      const axiosErr = err as AxiosError;
      if (axiosErr?.response?.status === 404) {
        setIsNotFound(true);
      } else {
        setError('Unable to load product details right now. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [identifier]);

  useEffect(() => {
    void fetchProductDetails();
  }, [fetchProductDetails]);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    if (product.images && product.images.length > 0) {
      return product.images.slice(0, 5);
    }
    return product.image ? [product.image] : [];
  }, [product]);

  const activeImage = galleryImages[selectedImageIndex] || galleryImages[0] || '';

  const discountPercent =
    product && product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const specEntries = product?.specifications
    ? Object.entries(product.specifications).filter(
        ([, value]) => value !== undefined && value !== ''
      )
    : [];

  const formattedCreatedAt = React.useMemo(() => {
    if (!product?.createdAt) return null;
    const date = new Date(product.createdAt);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }, [product?.createdAt]);

  if (isLoading) {
    return (
      <div className="bg-bg text-text-main min-h-screen py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-4 w-32 bg-surface rounded mb-8 animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-6 space-y-4">
              <div className="aspect-[4/3] bg-surface border border-border rounded-2xl animate-pulse" />
              <div className="flex justify-center gap-3">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="w-16 h-16 bg-surface border border-border rounded-xl animate-pulse"
                  />
                ))}
              </div>
            </div>
            <div className="lg:col-span-6 space-y-5">
              <div className="h-3 w-40 bg-surface rounded animate-pulse" />
              <div className="h-10 w-3/4 bg-surface rounded animate-pulse" />
              <div className="h-7 w-1/3 bg-surface rounded animate-pulse" />
              <div className="h-24 w-full bg-surface rounded-xl animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isNotFound) {
    return (
      <div className="bg-bg text-text-main min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
          <p className="text-[10px] uppercase tracking-[0.3em] text-primary font-sans mb-3">
            404 — Not Found
          </p>
          <h1 className="font-serif text-3xl text-text-main font-light mb-3">
            Product Not Found
          </h1>
          <p className="text-sm text-text-secondary mb-6">
            The jewellery piece you are looking for is unavailable or may have been removed.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs uppercase tracking-widest font-medium bg-primary text-surface rounded-lg hover:opacity-90 transition-opacity"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="bg-bg text-text-main min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
          <p className="text-sm text-text-secondary mb-4">
            {error || 'Unable to load product details.'}
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void fetchProductDetails()}
              className="px-5 py-2.5 text-xs uppercase tracking-widest font-medium bg-primary text-surface rounded-lg hover:opacity-90 transition-opacity"
            >
              Retry
            </button>
            <Link
              to="/shop"
              className="px-5 py-2.5 text-xs uppercase tracking-widest font-medium border border-border bg-bg text-text-main rounded-lg hover:border-primary transition-colors"
            >
              Back to Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-bg text-text-main min-h-screen py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Back Navigation */}
        <div className="mb-6 md:mb-8">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs tracking-wider text-text-secondary hover:text-primary transition-colors font-sans"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Shop
          </Link>
        </div>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Image Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-text-secondary/50 text-xs uppercase tracking-widest">
                  Image unavailable
                </div>
              )}

              {(product.isNew || product.isFeatured) && (
                <span className="absolute top-4 left-4 text-[10px] uppercase tracking-wider font-semibold bg-primary text-surface px-3 py-1 rounded-full shadow-sm">
                  {product.isNew ? 'New' : 'Featured'}
                </span>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev === 0 ? galleryImages.length - 1 : prev - 1
                    )
                  }
                  aria-label="Previous image"
                  className="w-8 h-8 rounded-full border border-border bg-surface text-text-secondary hover:border-primary hover:text-primary flex items-center justify-center transition-colors flex-shrink-0"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-2.5 overflow-x-auto py-1">
                  {galleryImages.map((imgUrl, index) => {
                    const isSelected = index === selectedImageIndex;
                    return (
                      <button
                        key={`${imgUrl}-${index}`}
                        type="button"
                        onClick={() => setSelectedImageIndex(index)}
                        aria-label={`View image ${index + 1}`}
                        className={`w-16 h-16 sm:w-20 sm:h-16 overflow-hidden rounded-xl border transition-all flex-shrink-0 ${
                          isSelected
                            ? 'border-primary ring-2 ring-primary/30 shadow-sm'
                            : 'border-border hover:border-primary/50 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`${product.name} thumbnail ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev === galleryImages.length - 1 ? 0 : prev + 1
                    )
                  }
                  aria-label="Next image"
                  className="w-8 h-8 rounded-full border border-border bg-surface text-text-secondary hover:border-primary hover:text-primary flex items-center justify-center transition-colors flex-shrink-0"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Right: Product Information */}
          <div className="lg:col-span-6 flex flex-col space-y-5">
            {/* SKU & Category */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary font-sans">
              <span>SKU: {product.sku}</span>
              {categoryName && (
                <>
                  <span className="text-border">|</span>
                  <span>Category: {categoryName}</span>
                </>
              )}
            </div>

            {/* Product Name */}
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] text-text-main font-light leading-tight">
              {product.name}
            </h1>

            {/* Price, MRP & Discount */}
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-serif text-text-main font-normal">
                {formatPrice(product.price)}
              </span>
              {product.mrp && product.mrp > product.price && (
                <>
                  <span className="text-base text-text-secondary line-through">
                    {formatPrice(product.mrp)}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/15 text-primary">
                    {discountPercent}% OFF
                  </span>
                </>
              )}
            </div>

            {/* Material & Availability Badges */}
            <div className="flex flex-wrap items-center gap-3">
              {product.material && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs border border-border bg-surface text-text-main font-sans">
                  <Gem className="w-3.5 h-3.5 text-primary" />
                  Material: {product.material}
                </span>
              )}
              <AvailabilityBadge fulfilmentType={product.fulfilmentType} />
            </div>

            {/* Short Description */}
            {product.description && (
              <p className="text-sm text-text-secondary leading-relaxed line-clamp-3">
                {product.description}
              </p>
            )}

            {/* Customisation & Fulfilment Highlight Card */}
            {(() => {
              const showAvailabilityBlock =
                product.fulfilmentType !== 'Ready to Ship' ||
                product.stockQuantity === null ||
                product.stockQuantity === 0;

              return (
                <div
                  className={`rounded-xl border border-border bg-surface p-4 sm:p-5 grid grid-cols-1 gap-4 ${
                    showAvailabilityBlock ? 'sm:grid-cols-2 sm:divide-x sm:divide-border/60' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                      <Palette className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs text-text-secondary font-sans">
                        Customisation
                      </p>
                      <p className="text-sm font-medium text-text-main">
                        {product.customisationAvailable ? 'Available' : 'Not Available'}
                      </p>
                      {product.customisationAvailable && product.customisationDetails && (
                        <p className="text-xs text-text-secondary mt-1">
                          {product.customisationDetails}
                        </p>
                      )}
                    </div>
                  </div>

                  {showAvailabilityBlock && (
                    <div className="flex items-start gap-3 sm:pl-4">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                        {product.fulfilmentType === 'Ready to Ship' ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs text-text-secondary font-sans">
                          {product.fulfilmentType === 'Ready to Ship'
                            ? 'Stock Availability'
                            : 'Production Time'}
                        </p>
                        <p className="text-sm font-medium text-text-main">
                          {product.fulfilmentType === 'Ready to Ship'
                            ? 'Out of Stock'
                            : product.productionTime
                              ? `${product.productionTime} days`
                              : 'Made to Order'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Add to Cart Action */}
            {(() => {
              const isOutOfStock =
                product.fulfilmentType === 'Ready to Ship' &&
                (product.stockQuantity === null || product.stockQuantity <= 0);
              const isUnavailable = product.status !== 'Active' || isOutOfStock;

              const handleAddToCart = async () => {
                if (isUnavailable || isCartUpdating) return;
                setCartFeedback(null);
                if (!isAuthenticated) {
                  dispatch(
                    addGuestCartItem({
                      product: {
                        id: product.id,
                        name: product.name,
                        slug: product.slug ?? '',
                        sku: product.sku,
                        price: product.price,
                        mrp: product.mrp,
                        images: (product.images ?? []).map((url) => ({ url, publicId: '' })),
                        fulfilmentType: product.fulfilmentType,
                        stockQuantity: product.stockQuantity,
                        productionTime: product.productionTime,
                        status: product.status,
                      },
                      quantity: 1,
                    })
                  );
                  setCartFeedback({
                    type: 'success',
                    message: 'Added to your bag.',
                  });
                  return;
                }
                try {
                  await dispatch(
                    addToCart({ productId: product.id, quantity: 1 })
                  ).unwrap();
                  setCartFeedback({
                    type: 'success',
                    message: 'Added to your bag.',
                  });
                } catch (err) {
                  setCartFeedback({
                    type: 'error',
                    message:
                      typeof err === 'string'
                        ? err
                        : 'Failed to add item to bag.',
                  });
                }
              };

              return (
                <div className="space-y-3 pt-2">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={isUnavailable || isCartUpdating}
                    className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-sm bg-primary text-white text-xs uppercase tracking-[0.2em] font-sans font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isCartUpdating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Adding to Bag...</span>
                      </>
                    ) : isOutOfStock ? (
                      <span>Out of Stock</span>
                    ) : product.status !== 'Active' ? (
                      <span>Currently Unavailable</span>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>Add to Cart</span>
                      </>
                    )}
                  </button>

                  {cartFeedback && (
                    <p
                      className={`text-xs font-sans ${
                        cartFeedback.type === 'success'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {cartFeedback.message}{' '}
                      {cartFeedback.type === 'success' && (
                        <Link to="/cart" className="underline hover:no-underline ml-1">
                          View Bag
                        </Link>
                      )}
                    </p>
                  )}
                </div>
              );
            })()}
          </div>
        </div>

        {/* Bottom Cards: Description & Specifications */}
        {(product.description || specEntries.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-10 md:mt-12">
            {product.description && (
              <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
                <div className="flex items-center gap-2.5 mb-4">
                  <span className="w-0.5 h-5 bg-primary rounded-full" />
                  <h2 className="font-serif text-xl text-text-main font-normal">
                    Product Description
                  </h2>
                </div>
                <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </section>
            )}

            {(specEntries.length > 0 || formattedCreatedAt) && (
              <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
                <div className="flex items-center gap-2.5 mb-4">
                  <span className="w-0.5 h-5 bg-primary rounded-full" />
                  <h2 className="font-serif text-xl text-text-main font-normal">
                    Specifications
                  </h2>
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                  {specEntries.map(([key, value]) => (
                    <div key={key} className="flex items-baseline gap-2">
                      <dt className="text-text-secondary capitalize min-w-[110px]">
                        {key}
                      </dt>
                      <dd className="text-text-main font-medium">
                        : {value}
                      </dd>
                    </div>
                  ))}
                  {formattedCreatedAt && (
                    <div className="flex items-baseline gap-2">
                      <dt className="text-text-secondary capitalize min-w-[110px]">
                        Created At
                      </dt>
                      <dd className="text-text-main font-medium">
                        : {formattedCreatedAt}
                      </dd>
                    </div>
                  )}
                </dl>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetailsPage;
