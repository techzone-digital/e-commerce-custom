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

export type GuestCartItem = CartItem;

export interface AddGuestCartItemPayload {
  product: CartProduct;
  quantity?: number;
}

export interface MergeCartItemPayload {
  productId: string;
  quantity: number;
}

export interface MergeCartPayload {
  mergeId: string;
  items: MergeCartItemPayload[];
}

export interface MergeCartWarning {
  productId: string;
  reason: string;
}

export interface MergeCartResponseData {
  cart: Cart;
  warnings: MergeCartWarning[];
}

export interface CartState {
  cart: Cart | null;
  items: CartItem[];
  guestItems: GuestCartItem[];
  isLoading: boolean;
  isUpdating: boolean;
  isMerging: boolean;
  mergeWarnings: MergeCartWarning[];
  error: string | null;
}

