import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import { cartService } from '../services/cart.service';
import {
  AddGuestCartItemPayload,
  AddToCartPayload,
  Cart,
  CartState,
  GuestCartItem,
  MergeCartPayload,
  MergeCartResponseData,
  UpdateCartItemPayload,
} from '../types/cart.types';
import { ApiResponse } from '@/types/api.types';
import { logout } from '@/features/auth/slices/authSlice';

const GUEST_CART_STORAGE_KEY = 'shivam_crafts_guest_cart';
const PENDING_MERGE_STORAGE_KEY = 'shivam_crafts_pending_merge_id';

const loadPendingMergeFromStorage = (): MergeCartPayload | null => {
  try {
    const raw = localStorage.getItem(PENDING_MERGE_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof (parsed as MergeCartPayload).mergeId === 'string' &&
      Array.isArray((parsed as MergeCartPayload).items)
    ) {
      return parsed as MergeCartPayload;
    }
    return null;
  } catch {
    return null;
  }
};

const savePendingMergeToStorage = (payload: MergeCartPayload): void => {
  try {
    localStorage.setItem(PENDING_MERGE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or access errors
  }
};

const clearPendingMergeStorage = (): void => {
  try {
    localStorage.removeItem(PENDING_MERGE_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
};

const loadGuestCartFromStorage = (): GuestCartItem[] => {
  try {
    const raw = localStorage.getItem(GUEST_CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GuestCartItem =>
        Boolean(
          item &&
            typeof item === 'object' &&
            typeof (item as GuestCartItem).productId === 'string' &&
            typeof (item as GuestCartItem).quantity === 'number' &&
            (item as GuestCartItem).quantity >= 1 &&
            (item as GuestCartItem).product &&
            typeof (item as GuestCartItem).product.id === 'string'
        )
    );
  } catch {
    return [];
  }
};

const saveGuestCartToStorage = (items: GuestCartItem[]): void => {
  try {
    localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or access errors
  }
};

const clearGuestCartStorage = (): void => {
  try {
    localStorage.removeItem(GUEST_CART_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
};

const initialState: CartState = {
  cart: null,
  items: [],
  guestItems: loadGuestCartFromStorage(),
  isLoading: false,
  isUpdating: false,
  isMerging: false,
  mergeWarnings: [],
  error: null,
};

const extractErrorMessage = (error: unknown, fallback: string): string => {
  if (isAxiosError<ApiResponse<null>>(error)) {
    return error.response?.data?.message || error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};

export const fetchCart = createAsyncThunk<
  Cart,
  void,
  { rejectValue: string }
>('cart/fetchCart', async (_, { rejectWithValue }) => {
  try {
    return await cartService.getCart();
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Failed to load cart'));
  }
});

export const addToCart = createAsyncThunk<
  Cart,
  AddToCartPayload,
  { rejectValue: string }
>('cart/addToCart', async (payload, { rejectWithValue }) => {
  try {
    return await cartService.addToCart(payload);
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Failed to add item to cart'));
  }
});

export const updateCartItem = createAsyncThunk<
  Cart,
  UpdateCartItemPayload,
  { rejectValue: string }
>('cart/updateCartItem', async (payload, { rejectWithValue }) => {
  try {
    return await cartService.updateCartItem(payload);
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Failed to update cart item'));
  }
});

export const removeCartItem = createAsyncThunk<
  Cart,
  string,
  { rejectValue: string }
>('cart/removeCartItem', async (productId, { rejectWithValue }) => {
  try {
    return await cartService.removeCartItem(productId);
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Failed to remove item from cart'));
  }
});

export const clearCart = createAsyncThunk<
  Cart,
  void,
  { rejectValue: string }
>('cart/clearCart', async (_, { rejectWithValue }) => {
  try {
    return await cartService.clearCart();
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Failed to clear cart'));
  }
});

export const mergeGuestCart = createAsyncThunk<
  MergeCartResponseData | null,
  void,
  { state: { cart: CartState }; rejectValue: string }
>(
  'cart/mergeGuestCart',
  async (_, { getState, rejectWithValue }) => {
    const existingPending = loadPendingMergeFromStorage();
    const payload: MergeCartPayload =
      existingPending ?? {
        mergeId: crypto.randomUUID(),
        items: getState().cart.guestItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      };

    if (payload.items.length === 0) {
      return null;
    }

    if (!existingPending) {
      savePendingMergeToStorage(payload);
    }

    try {
      return await cartService.mergeCart(payload);
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to merge guest cart'));
    }
  },
  {
    condition: (_, { getState }) => {
      const { isMerging, guestItems } = getState().cart;
      if (isMerging) return false;
      const hasPending = Boolean(loadPendingMergeFromStorage());
      return hasPending || guestItems.length > 0;
    },
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearCartError: (state) => {
      state.error = null;
    },
    resetCartState: (state) => {
      state.cart = null;
      state.items = [];
      state.isLoading = false;
      state.isUpdating = false;
      state.error = null;
    },
    addGuestCartItem: (state, action: PayloadAction<AddGuestCartItemPayload>) => {
      const { product } = action.payload;
      const quantity = Math.max(1, action.payload.quantity ?? 1);
      const existing = state.guestItems.find((item) => item.productId === product.id);
      if (existing) {
        existing.quantity += quantity;
        existing.product = product;
      } else {
        state.guestItems.push({
          productId: product.id,
          quantity,
          product,
        });
      }
      saveGuestCartToStorage(state.guestItems);
    },
    updateGuestCartItem: (state, action: PayloadAction<UpdateCartItemPayload>) => {
      const { productId, quantity } = action.payload;
      if (quantity < 1) {
        state.guestItems = state.guestItems.filter((item) => item.productId !== productId);
      } else {
        const existing = state.guestItems.find((item) => item.productId === productId);
        if (existing) {
          existing.quantity = quantity;
        }
      }
      saveGuestCartToStorage(state.guestItems);
    },
    removeGuestCartItem: (state, action: PayloadAction<string>) => {
      state.guestItems = state.guestItems.filter((item) => item.productId !== action.payload);
      saveGuestCartToStorage(state.guestItems);
    },
    clearGuestCart: (state) => {
      state.guestItems = [];
      clearGuestCartStorage();
    },
    restoreGuestCart: (state) => {
      state.guestItems = loadGuestCartFromStorage();
    },
  },
  extraReducers: (builder) => {
    // fetchCart
    builder
      .addCase(fetchCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.isLoading = false;
        state.cart = action.payload;
        state.items = action.payload.items;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Failed to load cart';
      });

    // addToCart
    builder
      .addCase(addToCart.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.cart = action.payload;
        state.items = action.payload.items;
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload ?? 'Failed to add item to cart';
      });

    // updateCartItem
    builder
      .addCase(updateCartItem.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.cart = action.payload;
        state.items = action.payload.items;
      })
      .addCase(updateCartItem.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload ?? 'Failed to update cart item';
      });

    // removeCartItem
    builder
      .addCase(removeCartItem.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(removeCartItem.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.cart = action.payload;
        state.items = action.payload.items;
      })
      .addCase(removeCartItem.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload ?? 'Failed to remove item from cart';
      });

    // clearCart
    builder
      .addCase(clearCart.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(clearCart.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.cart = action.payload;
        state.items = action.payload.items;
      })
      .addCase(clearCart.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload ?? 'Failed to clear cart';
      })
      .addCase(mergeGuestCart.pending, (state) => {
        state.isMerging = true;
        state.error = null;
      })
      .addCase(mergeGuestCart.fulfilled, (state, action) => {
        state.isMerging = false;
        if (action.payload) {
          state.cart = action.payload.cart;
          state.items = action.payload.cart.items;
          state.mergeWarnings = action.payload.warnings;
        }
        state.guestItems = [];
        clearGuestCartStorage();
        clearPendingMergeStorage();
      })
      .addCase(mergeGuestCart.rejected, (state, action) => {
        state.isMerging = false;
        state.error = action.payload ?? 'Failed to merge guest cart';
      })
      .addCase(logout, (state) => ({
        ...initialState,
        guestItems: state.guestItems,
      }));
  },
});

export const {
  clearCartError,
  resetCartState,
  addGuestCartItem,
  updateGuestCartItem,
  removeGuestCartItem,
  clearGuestCart,
  restoreGuestCart,
} = cartSlice.actions;
export default cartSlice.reducer;

