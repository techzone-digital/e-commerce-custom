import { apiClient } from '@/services/api/client';
import { API_ENDPOINTS } from '@/constants/apiEndpoints';
import { ApiResponse } from '@/types/api.types';
import {
  Category,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from '../types/category.types';

export const categoryService = {
  getAllCategories: async (): Promise<ApiResponse<{ categories: Category[] }>> => {
    const response = await apiClient.get<ApiResponse<{ categories: Category[] }>>(
      API_ENDPOINTS.ADMIN.CATEGORIES.BASE
    );
    return response.data;
  },

  getCategoryById: async (id: string): Promise<ApiResponse<{ category: Category }>> => {
    const response = await apiClient.get<ApiResponse<{ category: Category }>>(
      API_ENDPOINTS.ADMIN.CATEGORIES.BY_ID(id)
    );
    return response.data;
  },

  createCategory: async (
    payload: CreateCategoryPayload
  ): Promise<ApiResponse<{ category: Category }>> => {
    const response = await apiClient.post<ApiResponse<{ category: Category }>>(
      API_ENDPOINTS.ADMIN.CATEGORIES.BASE,
      payload
    );
    return response.data;
  },

  updateCategory: async (
    id: string,
    payload: UpdateCategoryPayload
  ): Promise<ApiResponse<{ category: Category }>> => {
    const response = await apiClient.patch<ApiResponse<{ category: Category }>>(
      API_ENDPOINTS.ADMIN.CATEGORIES.BY_ID(id),
      payload
    );
    return response.data;
  },

  deleteCategory: async (id: string): Promise<ApiResponse<null>> => {
    const response = await apiClient.delete<ApiResponse<null>>(
      API_ENDPOINTS.ADMIN.CATEGORIES.BY_ID(id)
    );
    return response.data;
  },

  uploadCategoryImage: async (
    id: string,
    file: File
  ): Promise<ApiResponse<{ category: Category }>> => {
    const formData = new FormData();
    formData.append('image', file);

    const response = await apiClient.post<ApiResponse<{ category: Category }>>(
      API_ENDPOINTS.ADMIN.CATEGORIES.UPLOAD_IMAGE(id),
      formData,
      {
        headers: {
          'Content-Type': undefined,
        },
      }
    );
    return response.data;
  },

  removeCategoryImage: async (
    id: string
  ): Promise<ApiResponse<{ category: Category }>> => {
    const response = await apiClient.delete<ApiResponse<{ category: Category }>>(
      API_ENDPOINTS.ADMIN.CATEGORIES.REMOVE_IMAGE(id)
    );
    return response.data;
  },
};

