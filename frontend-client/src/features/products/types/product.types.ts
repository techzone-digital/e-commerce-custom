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
  slug?: string;
  sku: string;
  name: string;
  categoryId: string;
  categoryName?: string;
  material: ProductMaterial;
  price: number;
  mrp?: number;
  image: string;
  secondaryImage?: string;
  images?: string[];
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
  createdAt?: string;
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

export type PublicProductSort = 'newest' | 'oldest' | 'price-asc' | 'price-desc';

export interface PublicProductsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  material?: ProductMaterial | string;
  fulfilmentType?: FulfilmentType | string;
  customisationAvailable?: boolean;
  isFeatured?: boolean;
  isNew?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: PublicProductSort;
}

export interface ProductPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedProductsResult {
  products: Product[];
  pagination: ProductPagination;
}

