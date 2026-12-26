import { apiClient } from '@/services/api/client';
import { API_ENDPOINTS } from '@/constants/apiEndpoints';
import {
  AddToCartPayload,
  Cart,
  MergeCartPayload,
  MergeCartResponseData,
  UpdateCartItemPayload,
} from '../types/cart.types';

interface CartApiResponse {
  success: boolean;
  message?: string;
  data: {
    cart: Cart;
  };
}

interface MergeCartApiResponse {
  success: boolean;
  message?: string;
  data: MergeCartResponseData;
}

export const cartService = {
  /**
   * Fetch the authenticated user's cart
   */
  async getCart(): Promise<Cart> {
    const response = await apiClient.get<CartApiResponse>(API_ENDPOINTS.CART.BASE);
    return response.data.data.cart;
  },

  /**
   * Add a product to the cart (or increment quantity)
   */
  async addToCart(payload: AddToCartPayload): Promise<Cart> {
    const response = await apiClient.post<CartApiResponse>(
      `${API_ENDPOINTS.CART.BASE}/items`,
      payload
    );
    return response.data.data.cart;
  },

  /**
   * Update the quantity of an existing cart item
   */
  async updateCartItem({ productId, quantity }: UpdateCartItemPayload): Promise<Cart> {
    const response = await apiClient.patch<CartApiResponse>(
      `${API_ENDPOINTS.CART.BASE}/items/${productId}`,
      { quantity }
    );
    return response.data.data.cart;
  },

  /**
   * Remove a single product from the cart
   */
  async removeCartItem(productId: string): Promise<Cart> {
    const response = await apiClient.delete<CartApiResponse>(
      `${API_ENDPOINTS.CART.BASE}/items/${productId}`
    );
    return response.data.data.cart;
  },

  /**
   * Clear all items from the cart
   */
  async clearCart(): Promise<Cart> {
    const response = await apiClient.delete<CartApiResponse>(API_ENDPOINTS.CART.BASE);
    return response.data.data.cart;
  },

  /**
   * Merge guest cart items into the authenticated user's cart
   */
  async mergeCart(payload: MergeCartPayload): Promise<MergeCartResponseData> {
    const response = await apiClient.post<MergeCartApiResponse>(
      API_ENDPOINTS.CART.MERGE,
      payload
    );
    return response.data.data;
  },
};

