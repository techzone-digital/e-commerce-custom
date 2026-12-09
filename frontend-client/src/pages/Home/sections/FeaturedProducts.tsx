import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { productService } from '../../../features/products/services/product.service';
import { Product } from '../../../features/products/types/product.types';

const formatPrice = (price: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const [wishlistActive, setWishlistActive] = useState(false);
  const [imgError, setImgError] = useState(false);
  const badge = product.isNew ? 'New' : product.isFeatured ? 'Featured' : null;

  return (
    <article className="group bg-surface border border-border rounded-xl overflow-hidden transition-shadow duration-300 hover:shadow-lg flex flex-col">
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-bg">
        {imgError ? (
          <div className="w-full h-full flex items-center justify-center bg-bg text-text-secondary/40 text-xs">
            Image unavailable
          </div>
        ) : (
          <img
            src={product.image}
            alt={product.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
            loading="lazy"
            decoding="async"
          />
        )}

        {/* Badge */}
        {badge && (
          <span className="absolute top-3 left-3 text-[10px] uppercase tracking-wider font-semibold bg-primary text-surface px-2.5 py-1 rounded-full">
            {badge}
          </span>
        )}

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => setWishlistActive((p) => !p)}
          aria-label={wishlistActive ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-200 shadow-sm ${
            wishlistActive
              ? 'bg-primary border-primary text-surface'
              : 'bg-surface/90 border-border text-text-secondary hover:border-primary hover:text-primary'
          }`}
        >
          <Heart
            className="w-4 h-4"
            strokeWidth={1.75}
            fill={wishlistActive ? 'currentColor' : 'none'}
          />
        </button>

        {/* Quick View overlay — mobile tap-friendly, desktop hover */}
        <div className="absolute inset-x-0 bottom-0 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
          <Link
            to={`/products/${product.slug || product.id}`}
            className="block w-full bg-primary/95 hover:bg-primary text-surface text-xs uppercase tracking-widest font-medium py-3 text-center transition-colors duration-200"
          >
            View Product
          </Link>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 flex flex-col flex-1">
        <p className="text-[10px] uppercase tracking-wider text-primary font-sans mb-1">
          {product.categoryName}
        </p>
        <h3 className="font-serif text-base text-text-main leading-snug mb-2 flex-1">
          {product.name}
        </h3>
        {/* Price */}
        <p className="text-xs text-text-secondary font-sans font-medium">
          {formatPrice(product.price)}
        </p>
      </div>
    </article>
  );
};

export const FeaturedProducts: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFeaturedProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await productService.getProducts({
        isFeatured: true,
        limit: 8,
      });
      setFeaturedProducts(result.products);
    } catch {
      setError('Unable to load featured products right now.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchFeaturedProducts();
  }, [fetchFeaturedProducts]);

  return (
    <section
      className="py-16 md:py-20 lg:py-24 bg-bg transition-colors duration-200"
      aria-labelledby="products-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 md:mb-12">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-primary font-sans mb-3">
              Handpicked
            </p>
            <h2
              id="products-heading"
              className="font-serif text-3xl sm:text-4xl md:text-5xl text-text-main font-light"
            >
              Featured Products
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-medium text-text-secondary hover:text-primary transition-colors duration-200 group flex-shrink-0"
          >
            Shop All
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5 lg:gap-6">
            {Array.from({ length: 4 }).map((_, idx) => (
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
              onClick={() => void fetchFeaturedProducts()}
              className="inline-flex items-center px-4 py-2 text-xs uppercase tracking-widest font-medium bg-primary text-surface rounded-lg hover:opacity-90 transition-opacity"
            >
              Retry
            </button>
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="rounded-xl border border-border bg-surface p-8 text-center">
            <p className="text-sm text-text-secondary">
              No featured products available at the moment.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5 lg:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Sample data notice */}
        <p className="mt-8 text-center text-xs text-text-secondary/50 italic font-sans">
          * Product images and details shown are sample UI content only.
        </p>
      </div>
    </section>
  );
};

export default FeaturedProducts;

