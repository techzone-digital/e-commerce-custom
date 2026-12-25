export type ProductCategory = string;

export interface CategoryReference {
  id: string;
  name: string;
  slug?: string;
}

export type ProductMaterial = 'Gold' | 'Silver' | 'Spadika';

export type FulfilmentType = 'Ready to Ship' | 'Made to Order';

export type ProductStatus = 'Active' | 'Inactive' | 'Draft';

export type BackendProductStatus = 'active' | 'inactive' | 'draft';

export interface ProductImage {
  url: string;
  publicId: string;
}

export type AdminProductSortOption =
  | 'newest'
  | 'oldest'
  | 'price-asc'
  | 'price-desc';

export interface ApiProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  categoryId: string;
  material: ProductMaterial;
  price: number;
  mrp?: number;
  images: ProductImage[];
  fulfilmentType: FulfilmentType;
  stockQuantity: number | null;
  productionTime: number | null;
  customisationAvailable: boolean;
  customisationDetails: string | null;
  status: BackendProductStatus;
  isNew: boolean;
  isFeatured: boolean;
  specifications: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface GetProductsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  fulfilmentType?: FulfilmentType;
  status?: BackendProductStatus;
  sort?: AdminProductSortOption;
}

export interface ProductPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GetProductsResponse {
  products: ApiProduct[];
  pagination: ProductPagination;
}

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
  images?: ProductImage[];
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

