import { apiClient } from '../../../services/api/client';
import { API_ENDPOINTS } from '../../../constants/apiEndpoints';
import { CategoryReference, CategoryStatus } from '../../products/types/product.types';

interface BackendCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  productCount?: number;
  displayOrder?: number;
  status: CategoryStatus;
}

interface GetCategoriesApiResponse {
  success: boolean;
  data: {
    categories: BackendCategory[];
  };
}

export interface StorefrontCategory extends CategoryReference {
  description?: string;
  image?: string;
  productCount?: number;
  displayOrder?: number;
}

const mapBackendCategory = (cat: BackendCategory): StorefrontCategory => ({
  id: cat.id,
  name: cat.name,
  slug: cat.slug,
  status: cat.status,
  description: cat.description,
  image: cat.image,
  productCount: cat.productCount,
  displayOrder: cat.displayOrder,
});

export const categoryService = {
  getActiveCategories: async (): Promise<StorefrontCategory[]> => {
    const response = await apiClient.get<GetCategoriesApiResponse>(
      API_ENDPOINTS.CATEGORIES.BASE
    );
    return (response.data.data.categories ?? []).map(mapBackendCategory);
  },
};

