export type ProductCategory = string;

export interface CategoryReference {
  id: string;
  name: string;
  slug?: string;
}

export type ProductMaterial = 'Gold' | 'Silver' | 'Spadika';

export type FulfilmentType = 'ready_to_ship' | 'made_to_order';

export type ProductAvailability = 'Ready to Ship' | 'Customisable';

export type ProductStatus = 'Active' | 'Inactive' | 'Draft';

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
  availability: ProductAvailability;
  fulfilmentType?: FulfilmentType;
  productionTime?: string | null;
  customisationAvailable?: boolean;
  customisationDetails?: string | null;
  status: ProductStatus;
  stockQuantity: number | null;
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
  availabilities: ProductAvailability[];
  sort: SortOption;
  searchQuery?: string;
}

