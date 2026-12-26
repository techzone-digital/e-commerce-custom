import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import { addressService } from '../services/address.service';
import {
  Address,
  CreateAddressPayload,
  UpdateAddressPayload,
} from '../types/address.types';
import { ApiResponse } from '@/types/api.types';
import { logout } from '@/features/auth/slices/authSlice';

export interface AddressState {
  addresses: Address[];
  selectedAddress: Address | null;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
}

const initialState: AddressState = {
  addresses: [],
  selectedAddress: null,
  isLoading: false,
  isSubmitting: false,
  error: null,
};

const extractErrorMessage = (err: unknown, fallback: string): string => {
  if (isAxiosError<ApiResponse<unknown>>(err) && err.response?.data?.message) {
    return err.response.data.message;
  }
  if (err instanceof Error) {
    return err.message;
  }
  return fallback;
};

const sortAddresses = (list: Address[]): Address[] =>
  [...list].sort((a, b) => {
    if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

export const fetchAddresses = createAsyncThunk<
  Address[],
  void,
  { rejectValue: string }
>('addresses/fetchAddresses', async (_, { rejectWithValue }) => {
  try {
    return await addressService.getAddresses();
  } catch (err: unknown) {
    return rejectWithValue(extractErrorMessage(err, 'Failed to fetch addresses.'));
  }
});

export const fetchAddressById = createAsyncThunk<
  Address,
  string,
  { rejectValue: string }
>('addresses/fetchAddressById', async (id, { rejectWithValue }) => {
  try {
    return await addressService.getAddressById(id);
  } catch (err: unknown) {
    return rejectWithValue(extractErrorMessage(err, 'Failed to fetch address.'));
  }
});

export const createAddress = createAsyncThunk<
  Address,
  CreateAddressPayload,
  { rejectValue: string }
>('addresses/createAddress', async (payload, { rejectWithValue }) => {
  try {
    return await addressService.createAddress(payload);
  } catch (err: unknown) {
    return rejectWithValue(extractErrorMessage(err, 'Failed to create address.'));
  }
});

export const updateAddress = createAsyncThunk<
  Address,
  { id: string; payload: UpdateAddressPayload },
  { rejectValue: string }
>('addresses/updateAddress', async ({ id, payload }, { rejectWithValue }) => {
  try {
    return await addressService.updateAddress(id, payload);
  } catch (err: unknown) {
    return rejectWithValue(extractErrorMessage(err, 'Failed to update address.'));
  }
});

export const deleteAddress = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>('addresses/deleteAddress', async (id, { rejectWithValue }) => {
  try {
    return await addressService.deleteAddress(id);
  } catch (err: unknown) {
    return rejectWithValue(extractErrorMessage(err, 'Failed to delete address.'));
  }
});

export const setDefaultAddress = createAsyncThunk<
  Address,
  string,
  { rejectValue: string }
>('addresses/setDefaultAddress', async (id, { rejectWithValue }) => {
  try {
    return await addressService.setDefaultAddress(id);
  } catch (err: unknown) {
    return rejectWithValue(
      extractErrorMessage(err, 'Failed to set default address.')
    );
  }
});

const addressSlice = createSlice({
  name: 'addresses',
  initialState,
  reducers: {
    clearAddressError(state) {
      state.error = null;
    },
    clearSelectedAddress(state) {
      state.selectedAddress = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchAddresses
      .addCase(fetchAddresses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAddresses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.addresses = sortAddresses(action.payload);
      })
      .addCase(fetchAddresses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Failed to fetch addresses.';
      })
      // fetchAddressById
      .addCase(fetchAddressById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAddressById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedAddress = action.payload;
      })
      .addCase(fetchAddressById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Failed to fetch address.';
      })
      // createAddress
      .addCase(createAddress.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(createAddress.fulfilled, (state, action) => {
        state.isSubmitting = false;
        const created = action.payload;
        const baseList = created.isDefault
          ? state.addresses.map((addr) => ({ ...addr, isDefault: false }))
          : state.addresses;
        state.addresses = sortAddresses([created, ...baseList]);
      })
      .addCase(createAddress.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload ?? 'Failed to create address.';
      })
      // updateAddress
      .addCase(updateAddress.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(updateAddress.fulfilled, (state, action) => {
        state.isSubmitting = false;
        const updated = action.payload;
        state.addresses = sortAddresses(
          state.addresses.map((addr) => {
            if (addr._id === updated._id) return updated;
            return updated.isDefault ? { ...addr, isDefault: false } : addr;
          })
        );
        if (state.selectedAddress?._id === updated._id) {
          state.selectedAddress = updated;
        }
      })
      .addCase(updateAddress.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload ?? 'Failed to update address.';
      })
      // deleteAddress
      .addCase(deleteAddress.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(deleteAddress.fulfilled, (state, action) => {
        state.isSubmitting = false;
        const deletedId = action.payload;
        const wasDefault = state.addresses.find(
          (addr) => addr._id === deletedId
        )?.isDefault;
        const remaining = state.addresses.filter(
          (addr) => addr._id !== deletedId
        );
        if (wasDefault && remaining.length > 0) {
          const mostRecent = [...remaining].sort(
            (a, b) =>
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          )[0];
          state.addresses = sortAddresses(
            remaining.map((addr) =>
              addr._id === mostRecent._id ? { ...addr, isDefault: true } : addr
            )
          );
        } else {
          state.addresses = sortAddresses(remaining);
        }
        if (state.selectedAddress?._id === deletedId) {
          state.selectedAddress = null;
        }
      })
      .addCase(deleteAddress.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload ?? 'Failed to delete address.';
      })
      // setDefaultAddress
      .addCase(setDefaultAddress.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(setDefaultAddress.fulfilled, (state, action) => {
        state.isSubmitting = false;
        const updated = action.payload;
        state.addresses = sortAddresses(
          state.addresses.map((addr) =>
            addr._id === updated._id
              ? updated
              : { ...addr, isDefault: false }
          )
        );
      })
      .addCase(setDefaultAddress.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload ?? 'Failed to set default address.';
      })
      // Reset on logout
      .addCase(logout, () => initialState);
  },
});

export const { clearAddressError, clearSelectedAddress } = addressSlice.actions;
export default addressSlice.reducer;

