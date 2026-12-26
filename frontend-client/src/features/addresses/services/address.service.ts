import { apiClient } from '@/services/api/client';
import { API_ENDPOINTS } from '@/constants/apiEndpoints';
import {
  Address,
  CreateAddressPayload,
  UpdateAddressPayload,
} from '../types/address.types';

interface AddressListApiResponse {
  success: boolean;
  message?: string;
  data: {
    addresses: Address[];
  };
}

interface AddressApiResponse {
  success: boolean;
  message?: string;
  data: {
    address: Address;
  };
}

interface DeleteAddressApiResponse {
  success: boolean;
  message?: string;
  data: {
    deletedId: string;
  };
}

export const addressService = {
  /**
   * Fetch all saved addresses for the authenticated user
   */
  async getAddresses(): Promise<Address[]> {
    const response = await apiClient.get<AddressListApiResponse>(
      API_ENDPOINTS.ADDRESSES.BASE
    );
    return response.data.data.addresses;
  },

  /**
   * Fetch a single address by ID
   */
  async getAddressById(id: string): Promise<Address> {
    const response = await apiClient.get<AddressApiResponse>(
      API_ENDPOINTS.ADDRESSES.DETAILS(id)
    );
    return response.data.data.address;
  },

  /**
   * Create a new address
   */
  async createAddress(payload: CreateAddressPayload): Promise<Address> {
    const response = await apiClient.post<AddressApiResponse>(
      API_ENDPOINTS.ADDRESSES.BASE,
      payload
    );
    return response.data.data.address;
  },

  /**
   * Update an existing address
   */
  async updateAddress(
    id: string,
    payload: UpdateAddressPayload
  ): Promise<Address> {
    const response = await apiClient.patch<AddressApiResponse>(
      API_ENDPOINTS.ADDRESSES.DETAILS(id),
      payload
    );
    return response.data.data.address;
  },

  /**
   * Delete an address by ID
   */
  async deleteAddress(id: string): Promise<string> {
    const response = await apiClient.delete<DeleteAddressApiResponse>(
      API_ENDPOINTS.ADDRESSES.DETAILS(id)
    );
    return response.data.data.deletedId;
  },

  /**
   * Set an address as the default delivery address
   */
  async setDefaultAddress(id: string): Promise<Address> {
    const response = await apiClient.patch<AddressApiResponse>(
      API_ENDPOINTS.ADDRESSES.SET_DEFAULT(id)
    );
    return response.data.data.address;
  },
};

