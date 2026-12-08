import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  categoryService,
  StorefrontCategory,
} from '../../../features/categories/services/category.service';

export const CategorySection: React.FC = () => {
  const [categories, setCategories] = useState<StorefrontCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await categoryService.getActiveCategories();
      setCategories(data.filter((cat) => cat.status !== 'inactive'));
    } catch {
      setError('Unable to load categories right now.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  return (
    <section
      id="categories"
      className="py-16 md:py-20 lg:py-24 bg-bg transition-colors duration-200"
      aria-labelledby="categories-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 md:mb-12">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-primary font-sans mb-3">
              Collections
            </p>
            <h2
              id="categories-heading"
              className="font-serif text-3xl sm:text-4xl md:text-5xl text-text-main font-light"
            >
              Shop by Category
            </h2>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-medium text-text-secondary hover:text-primary transition-colors duration-200 group flex-shrink-0"
          >
            View All
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Category Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-xl aspect-[3/4] bg-surface border border-border animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-border bg-surface p-8 text-center">
            <p className="text-sm text-text-secondary mb-4">{error}</p>
            <button
              type="button"
              onClick={() => void fetchCategories()}
              className="inline-flex items-center px-4 py-2 text-xs uppercase tracking-widest font-medium bg-primary text-surface rounded-lg hover:opacity-90 transition-opacity"
            >
              Retry
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-xl border border-border bg-surface p-8 text-center">
            <p className="text-sm text-text-secondary">
              No categories available at the moment.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop?category=${encodeURIComponent(cat.slug || cat.id)}`}
                className="group relative overflow-hidden rounded-xl aspect-[3/4] block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={`Browse ${cat.name}`}
              >
                {/* Image */}
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="w-full h-full bg-surface flex items-center justify-center text-text-secondary/50 text-xs">
                    {cat.name}
                  </div>
                )}

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent transition-opacity duration-300 group-hover:from-black/85" />

                {/* Text */}
                <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5">
                  <h3 className="font-serif text-sm sm:text-base md:text-lg font-normal text-white leading-tight mb-0.5">
                    {cat.name}
                  </h3>
                  {cat.description && (
                    <p className="text-[10px] sm:text-xs text-white/60 font-sans tracking-wide opacity-0 group-hover:opacity-100 transition-opacity duration-300 -translate-y-1 group-hover:translate-y-0 transform">
                      {cat.description}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default CategorySection;

