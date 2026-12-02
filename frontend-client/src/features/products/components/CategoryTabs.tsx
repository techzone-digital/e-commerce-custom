import React from 'react';
import { CategoryReference } from '../types/product.types';
import { MOCK_CATEGORIES } from '../../categories/data/mockCategories';

const DEFAULT_CATEGORIES: CategoryReference[] = [
  { id: 'all', name: 'All Jewellery' },
  ...MOCK_CATEGORIES.filter((c) => c.status === 'active').map((c) => ({
    id: c.id,
    name: c.name,
    status: c.status,
  })),
];

interface CategoryTabsProps {
  activeCategory: string;
  onSelectCategory: (categoryId: string) => void;
  categories?: CategoryReference[];
  productCountPerCategory?: Record<string, number>;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  activeCategory,
  onSelectCategory,
  categories = DEFAULT_CATEGORIES,
  productCountPerCategory,
}) => {
  const visibleCategories = categories.filter(
    (category) => category.id === 'all' || category.status === 'active'
  );

  return (
    <nav
      aria-label="Jewellery Categories"
      className="w-full overflow-x-auto scrollbar-none border-b border-border/60"
    >
      <div className="flex items-stretch min-w-max">
        {visibleCategories.map((category) => {
          const isActive = activeCategory === category.id;
          const count = productCountPerCategory?.[category.id];

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(category.id)}
              className={`relative group px-5 sm:px-6 py-4 flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.2em] whitespace-nowrap transition-all duration-200 focus:outline-none ${
                isActive
                  ? 'text-primary font-semibold'
                  : 'text-text-secondary hover:text-text-main font-normal'
              }`}
            >
              <span>{category.name}</span>
              {count !== undefined && (
                <span
                  className={`text-[9px] font-normal tabular-nums transition-colors duration-200 ${
                    isActive
                      ? 'text-primary'
                      : 'text-text-secondary/50 group-hover:text-text-secondary'
                  }`}
                >
                  ({count})
                </span>
              )}

              {/* Active indicator */}
              <span
                className={`absolute bottom-0 left-0 right-0 h-[2px] bg-primary transition-all duration-300 ${
                  isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                } origin-left`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
};
