export type ProductCategory = string;

export type ProductStatus = 'Active' | 'Inactive' | 'Draft';

export type CategoryStatus = 'active' | 'inactive';

export interface CategoryReference {
  id: string;
  name: string;
  slug?: string;
  status?: CategoryStatus;
}

export type ProductMaterial = 'Gold' | 'Silver' | 'Spadika';

export type ProductAvailability = 'Ready to Ship' | 'Made to Order' | 'Customisable';

export type SortOption =
  | 'featured'
  | 'newest'
  | 'price-asc'
  | 'price-desc';

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  categoryName?: string;
  material: ProductMaterial;
  price: number;
  image: string;
  secondaryImage?: string;
  availability: ProductAvailability;
  status?: ProductStatus;
  isNew?: boolean;
  isFeatured?: boolean;
  rating?: number;
  description?: string;
  details?: {
    metalPurity?: string;
    weightApprox?: string;
    gemstone?: string;
    dimensions?: string;
  };
}

export interface ProductFilterState {
  category: ProductCategory;
  minPrice: number;
  maxPrice: number;
  materials: ProductMaterial[];
  availabilities: ProductAvailability[];
  sort: SortOption;
  searchQuery?: string;
}

