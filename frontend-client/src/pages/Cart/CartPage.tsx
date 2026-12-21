import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';

export interface MockCartItem {
  id: string;
  name: string;
  sku?: string;
  price: number;
  mrp?: number;
  quantity: number;
  image: string;
  slug: string;
}

// Temporary local mock data for UI preview — replace with API/Redux state later
const INITIAL_MOCK_CART_ITEMS: MockCartItem[] = [
  {
    id: 'mock-1',
    name: 'Kundan Heritage Gold Choker',
    sku: 'SC-GLD-001',
    price: 48500,
    mrp: 54000,
    quantity: 1,
    image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=400&q=80',
    slug: 'kundan-heritage-gold-choker',
  },
  {
    id: 'mock-2',
    name: '925 Silver Temple Jhumkas',
    sku: 'SC-SLV-014',
    price: 6200,
    mrp: 7500,
    quantity: 2,
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80',
    slug: '925-silver-temple-jhumkas',
  },
];

const formatINR = (amount: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

export const CartPage: React.FC = () => {
  const [items, setItems] = useState<MockCartItem[]>(INITIAL_MOCK_CART_ITEMS);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const { subtotal, savings, total } = useMemo(() => {
    const sub = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const sav = items.reduce((sum, item) => {
      if (item.mrp && item.mrp > item.price) {
        return sum + (item.mrp - item.price) * item.quantity;
      }
      return sum;
    }, 0);
    return { subtotal: sub, savings: sav, total: sub };
  }, [items]);

  const handleQuantityChange = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  };

  const handleRemove = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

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

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const itemSubtotal = item.price * item.quantity;
              return (
                <div
                  key={item.id}
                  className="bg-surface border border-border rounded-sm p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-6 transition-colors"
                >
                  {/* Product Image */}
                  <Link
                    to={`/products/${item.slug}`}
                    className="w-full sm:w-28 h-44 sm:h-28 flex-shrink-0 overflow-hidden rounded-sm bg-background border border-border"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </Link>

                  {/* Item Details */}
                  <div className="flex-1 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          to={`/products/${item.slug}`}
                          className="font-serif text-lg sm:text-xl text-text-main hover:text-primary transition-colors"
                        >
                          {item.name}
                        </Link>
                        {item.sku && (
                          <p className="text-[11px] uppercase tracking-wider text-text-secondary font-sans mt-1">
                            SKU: {item.sku}
                          </p>
                        )}
                        <div className="flex items-baseline gap-2 mt-2">
                          <span className="text-sm font-medium text-text-main font-sans">
                            {formatINR(item.price)}
                          </span>
                          {item.mrp && item.mrp > item.price && (
                            <span className="text-xs text-text-secondary line-through font-sans">
                              {formatINR(item.mrp)}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemove(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="p-2 text-text-secondary hover:text-red-600 transition-colors rounded-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Quantity & Subtotal */}
                    <div className="flex items-center justify-between pt-3 border-t border-border/60">
                      <div className="inline-flex items-center border border-border rounded-sm bg-background">
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(item.id, -1)}
                          disabled={item.quantity <= 1}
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
                          onClick={() => handleQuantityChange(item.id, 1)}
                          aria-label="Increase quantity"
                          className="p-2 text-text-main hover:text-primary transition-colors"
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

