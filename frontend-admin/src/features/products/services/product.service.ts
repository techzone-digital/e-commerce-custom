import { apiClient } from '@/services/api/client';
import { API_ENDPOINTS } from '@/constants/apiEndpoints';
import { ApiResponse } from '@/types/api.types';
import {
  ApiProduct,
  GetProductsQueryParams,
  GetProductsResponse,
} from '../types/product.types';

export const productService = {
  getAllProducts: async (
    params?: GetProductsQueryParams
  ): Promise<ApiResponse<GetProductsResponse>> => {
    const response = await apiClient.get<ApiResponse<GetProductsResponse>>(
      API_ENDPOINTS.ADMIN.PRODUCTS.BASE,
      { params }
    );
    return response.data;
  },

  getProductById: async (
    id: string
  ): Promise<ApiResponse<{ product: ApiProduct }>> => {
    const response = await apiClient.get<ApiResponse<{ product: ApiProduct }>>(
      API_ENDPOINTS.ADMIN.PRODUCTS.BY_ID(id)
    );
    return response.data;
  },

  createProduct: async (
    formData: FormData
  ): Promise<ApiResponse<{ product: ApiProduct }>> => {
    const response = await apiClient.post<ApiResponse<{ product: ApiProduct }>>(
      API_ENDPOINTS.ADMIN.PRODUCTS.BASE,
      formData,
      {
        headers: {
          'Content-Type': undefined,
        },
      }
    );
    return response.data;
  },

  deleteProduct: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete<ApiResponse<void>>(
      API_ENDPOINTS.ADMIN.PRODUCTS.BY_ID(id)
    );
    return response.data;
  },

  updateProduct: async (
    id: string,
    formData: FormData
  ): Promise<ApiResponse<{ product: ApiProduct }>> => {
    const response = await apiClient.patch<ApiResponse<{ product: ApiProduct }>>(
      API_ENDPOINTS.ADMIN.PRODUCTS.BY_ID(id),
      formData,
      {
        headers: {
          'Content-Type': undefined,
        },
      }
    );
    return response.data;
  },
};

