import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import { cartService } from '../services/cart.service';
import {
  AddToCartPayload,
  Cart,
  CartState,
  UpdateCartItemPayload,
} from '../types/cart.types';
import { ApiResponse } from '@/types/api.types';
import { logout } from '@/features/auth/slices/authSlice';

const initialState: CartState = {
  cart: null,
  items: [],
  isLoading: false,
  isUpdating: false,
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
      .addCase(logout, () => initialState);
  },
});

export const { clearCartError, resetCartState } = cartSlice.actions;
export default cartSlice.reducer;

