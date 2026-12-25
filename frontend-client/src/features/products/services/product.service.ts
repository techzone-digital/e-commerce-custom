import { apiClient } from '../../../services/api/client';
import { API_ENDPOINTS } from '../../../constants/apiEndpoints';
import {
  FulfilmentType,
  PaginatedProductsResult,
  Product,
  ProductMaterial,
  ProductPagination,
  ProductStatus,
  PublicProductsQueryParams,
} from '../types/product.types';

interface BackendProductImage {
  url: string;
  publicId: string;
}

interface BackendProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description?: string;
  categoryId: string;
  categoryName?: string;
  material: ProductMaterial;
  price: number;
  mrp?: number;
  images?: BackendProductImage[];
  fulfilmentType: FulfilmentType;
  stockQuantity: number | null;
  productionTime: number | null;
  customisationAvailable: boolean;
  customisationDetails: string | null;
  status: 'active' | 'inactive' | 'draft';
  isNew?: boolean;
  isFeatured?: boolean;
  specifications?: Record<string, string>;
  createdAt?: string;
}

interface GetProductsApiResponse {
  success: boolean;
  message?: string;
  data: {
    products: BackendProduct[];
    pagination: ProductPagination;
  };
}

interface GetProductDetailsApiResponse {
  success: boolean;
  message?: string;
  data: {
    product: BackendProduct;
  };
}

const normalizeProductStatus = (status: BackendProduct['status']): ProductStatus => {
  switch (status) {
    case 'active':
      return 'Active';
    case 'inactive':
      return 'Inactive';
    case 'draft':
      return 'Draft';
    default:
      return 'Active';
  }
};

const mapBackendProduct = (item: BackendProduct): Product => ({
  id: item.id,
  slug: item.slug,
  sku: item.sku,
  name: item.name,
  categoryId: item.categoryId,
  categoryName: item.categoryName,
  material: item.material,
  price: item.price,
  mrp: item.mrp,
  image: item.images?.[0]?.url ?? '',
  secondaryImage: item.images?.[1]?.url,
  images: (item.images ?? []).map((img) => img.url).filter(Boolean),
  fulfilmentType: item.fulfilmentType,
  stockQuantity: item.stockQuantity ?? null,
  productionTime: item.productionTime ?? null,
  customisationAvailable: Boolean(item.customisationAvailable),
  customisationDetails: item.customisationDetails ?? null,
  status: normalizeProductStatus(item.status),
  isNew: Boolean(item.isNew),
  isFeatured: Boolean(item.isFeatured),
  description: item.description,
  specifications: item.specifications,
  createdAt: item.createdAt,
});

export const productService = {
  getProducts: async (
    params?: PublicProductsQueryParams
  ): Promise<PaginatedProductsResult> => {
    const response = await apiClient.get<GetProductsApiResponse>(
      API_ENDPOINTS.PRODUCTS.BASE,
      { params }
    );

    const { products, pagination } = response.data.data;
    return {
      products: (products ?? []).map(mapBackendProduct),
      pagination,
    };
  },

  getProductByIdOrSlug: async (identifier: string): Promise<Product> => {
    const response = await apiClient.get<GetProductDetailsApiResponse>(
      API_ENDPOINTS.PRODUCTS.DETAILS(identifier)
    );
    return mapBackendProduct(response.data.data.product);
  },
};

