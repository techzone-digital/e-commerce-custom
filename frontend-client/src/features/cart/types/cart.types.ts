import { FulfilmentType, ProductStatus } from '@/features/products/types/product.types';

export interface CartProductImage {
  url: string;
  publicId: string;
}

export interface CartProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  mrp?: number;
  images: CartProductImage[];
  fulfilmentType: FulfilmentType;
  stockQuantity: number | null;
  productionTime?: number | null;
  status: ProductStatus;
}

export interface CartItem {
  productId: string;
  quantity: number;
  product: CartProduct;
}

export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  createdAt: string;
  updatedAt: string;
}

export interface AddToCartPayload {
  productId: string;
  quantity: number;
}

export interface UpdateCartItemPayload {
  productId: string;
  quantity: number;
}

export interface CartState {
  cart: Cart | null;
  items: CartItem[];
  isLoading: boolean;
  isUpdating: boolean;
  error: string | null;
}

