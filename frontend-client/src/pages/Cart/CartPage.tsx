import React, { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchCart,
  updateCartItem,
  removeCartItem,
  clearCartError,
} from '@/features/cart/slices/cartSlice';

const formatINR = (amount: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

export const CartPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isInitialized } = useAppSelector((state) => state.auth);
  const { items, isLoading, isUpdating, error } = useAppSelector((state) => state.cart);

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [dispatch, isInitialized, isAuthenticated]);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const { subtotal, savings, total } = useMemo(() => {
    const sub = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const sav = items.reduce((sum, item) => {
      if (item.product.mrp && item.product.mrp > item.product.price) {
        return sum + (item.product.mrp - item.product.price) * item.quantity;
      }
      return sum;
    }, 0);
    return { subtotal: sub, savings: sav, total: sub };
  }, [items]);

  const handleQuantityChange = (productId: string, currentQuantity: number, delta: number) => {
    if (isUpdating) return;
    const nextQuantity = Math.max(1, currentQuantity + delta);
    if (nextQuantity === currentQuantity) return;
    dispatch(updateCartItem({ productId, quantity: nextQuantity }));
  };

  const handleRemove = (productId: string) => {
    if (isUpdating) return;
    dispatch(removeCartItem(productId));
  };

  if (!isInitialized || (isAuthenticated && isLoading && items.length === 0)) {
    return (
      <section className="min-h-[65vh] flex items-center justify-center px-4 py-16 sm:py-24 bg-background transition-colors duration-200">
        <div className="flex flex-col items-center gap-3 text-text-secondary">
          <Loader2 className="w-7 h-7 animate-spin text-primary" />
          <p className="text-xs uppercase tracking-[0.2em] font-sans">Loading your bag...</p>
        </div>
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="min-h-[65vh] flex items-center justify-center px-4 py-16 sm:py-24 bg-background transition-colors duration-200">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full border border-border bg-surface flex items-center justify-center text-primary">
            <ShoppingBag className="w-7 h-7" strokeWidth={1.5} />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-text-main font-light mb-3">
            Sign In to View Your Bag
          </h1>
          <p className="text-sm text-text-secondary font-sans leading-relaxed mb-8">
            Sign in to access your saved jewellery pieces and continue to checkout.
          </p>
          <Link
            to="/login"
            state={{ from: '/cart' }}
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-sm bg-primary text-white text-xs uppercase tracking-[0.2em] font-sans font-medium hover:bg-primary/90 transition-colors"
          >
            <span>Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="min-h-[65vh] flex items-center justify-center px-4 py-16 sm:py-24 bg-background transition-colors duration-200">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full border border-border bg-surface flex items-center justify-center text-primary">
            <ShoppingBag className="w-7 h-7" strokeWidth={1.5} />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-text-main font-light mb-3">
            Your Bag is Empty
          </h1>
          <p className="text-sm text-text-secondary font-sans leading-relaxed mb-8">
            Discover handcrafted gold, silver, and spadika pieces curated for timeless elegance.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-sm bg-primary text-white text-xs uppercase tracking-[0.2em] font-sans font-medium hover:bg-primary/90 transition-colors"
          >
            <span>Explore Collection</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="pt-4 pb-10 sm:pt-6 sm:pb-14 lg:pb-16 bg-background transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 mb-8 border-b border-border">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-primary font-sans mb-2">
              Shopping Bag
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-text-main font-light">
              Your Cart{' '}
              <span className="text-lg sm:text-xl text-text-secondary font-sans font-normal">
                ({totalCount} {totalCount === 1 ? 'item' : 'items'})
              </span>
            </h1>
          </div>
          <Link
            to="/shop"
            className="text-xs uppercase tracking-[0.18em] text-text-secondary hover:text-primary transition-colors font-sans inline-flex items-center gap-1.5"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-sm border border-red-300 bg-red-50 dark:bg-red-950/30 dark:border-red-800 flex items-center justify-between gap-3 text-sm text-red-700 dark:text-red-300 font-sans">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => dispatch(clearCartError())}
              className="text-xs uppercase tracking-wider underline hover:no-underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const { product } = item;
              const itemSubtotal = product.price * item.quantity;
              const imageUrl = product.images[0]?.url || '';
              return (
                <div
                  key={item.productId}
                  className="bg-surface border border-border rounded-sm p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-6 transition-colors"
                >
                  {/* Product Image */}
                  <Link
                    to={`/products/${product.slug}`}
                    className="w-full sm:w-28 h-44 sm:h-28 flex-shrink-0 overflow-hidden rounded-sm bg-background border border-border"
                  >
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </Link>

                  {/* Item Details */}
                  <div className="flex-1 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          to={`/products/${product.slug}`}
                          className="font-serif text-lg sm:text-xl text-text-main hover:text-primary transition-colors"
                        >
                          {product.name}
                        </Link>
                        {product.sku && (
                          <p className="text-[11px] uppercase tracking-wider text-text-secondary font-sans mt-1">
                            SKU: {product.sku}
                          </p>
                        )}
                        <div className="flex items-baseline gap-2 mt-2">
                          <span className="text-sm font-medium text-text-main font-sans">
                            {formatINR(product.price)}
                          </span>
                          {product.mrp && product.mrp > product.price && (
                            <span className="text-xs text-text-secondary line-through font-sans">
                              {formatINR(product.mrp)}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemove(item.productId)}
                        disabled={isUpdating}
                        aria-label={`Remove ${product.name}`}
                        className="p-2 text-text-secondary hover:text-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors rounded-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Quantity & Subtotal */}
                    <div className="flex items-center justify-between pt-3 border-t border-border/60">
                      <div className="inline-flex items-center border border-border rounded-sm bg-background">
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(item.productId, item.quantity, -1)}
                          disabled={item.quantity <= 1 || isUpdating}
                          aria-label="Decrease quantity"
                          className="p-2 text-text-main hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 py-1 text-xs font-sans font-medium text-text-main min-w-[2.5rem] text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(item.productId, item.quantity, 1)}
                          disabled={isUpdating}
                          aria-label="Increase quantity"
                          className="p-2 text-text-main hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-[10px] uppercase tracking-wider text-text-secondary font-sans">
                          Subtotal
                        </p>
                        <p className="text-base font-serif font-medium text-text-main">
                          {formatINR(itemSubtotal)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-4 bg-surface border border-border rounded-sm p-6 sticky top-24">
            <h2 className="font-serif text-2xl text-text-main font-light pb-4 mb-5 border-b border-border">
              Order Summary
            </h2>

            <div className="space-y-3 text-sm font-sans">
              <div className="flex items-center justify-between text-text-secondary">
                <span>Subtotal ({totalCount} {totalCount === 1 ? 'item' : 'items'})</span>
                <span className="text-text-main font-medium">{formatINR(subtotal)}</span>
              </div>

              {savings > 0 && (
                <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
                  <span>Savings</span>
                  <span className="font-medium">-{formatINR(savings)}</span>
                </div>
              )}

              <div className="pt-4 mt-4 border-t border-border flex items-center justify-between">
                <span className="text-base font-serif text-text-main">Total</span>
                <span className="text-xl font-serif font-medium text-text-main">
                  {formatINR(total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="w-full mt-6 px-6 py-3.5 rounded-sm bg-primary text-white text-xs uppercase tracking-[0.2em] font-sans font-medium hover:bg-primary/90 transition-colors"
            >
              Proceed to Checkout
            </button>

            <Link
              to="/shop"
              className="block w-full text-center mt-4 text-xs uppercase tracking-[0.18em] text-text-secondary hover:text-primary transition-colors font-sans"
            >
              Continue Shopping
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default CartPage;
