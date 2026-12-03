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

export type FulfilmentType = 'Ready to Ship' | 'Made to Order';

export type SortOption =
  | 'featured'
  | 'newest'
  | 'price-asc'
  | 'price-desc';

export interface Product {
  id: string;
  sku: string;
  name: string;
  categoryId: string;
  categoryName?: string;
  material: ProductMaterial;
  price: number;
  mrp?: number;
  image: string;
  secondaryImage?: string;
  fulfilmentType: FulfilmentType;
  stockQuantity: number | null;
  productionTime: number | null;
  customisationAvailable: boolean;
  customisationDetails: string | null;
  status: ProductStatus;
  isNew?: boolean;
  isFeatured?: boolean;
  rating?: number;
  description?: string;
  specifications?: Record<string, string>;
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
  fulfilmentTypes: FulfilmentType[];
  customisableOnly?: boolean;
  sort: SortOption;
  searchQuery?: string;
}

