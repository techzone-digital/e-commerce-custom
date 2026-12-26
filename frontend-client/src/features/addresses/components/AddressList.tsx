import React, { useEffect, useState } from 'react';
import { AlertCircle, Loader2, MapPin, Plus } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  clearAddressError,
  createAddress,
  deleteAddress,
  fetchAddresses,
  setDefaultAddress,
  updateAddress,
} from '../slices/addressSlice';
import { Address, CreateAddressPayload } from '../types/address.types';
import { AddressCard } from './AddressCard';
import { AddressForm } from './AddressForm';

export interface AddressListProps {
  selectable?: boolean;
  selectedAddressId?: string | null;
  onSelectAddress?: (address: Address) => void;
  title?: string;
}

export const AddressList: React.FC<AddressListProps> = ({
  selectable = false,
  selectedAddressId = null,
  onSelectAddress,
  title = 'Saved Addresses',
}) => {
  const dispatch = useAppDispatch();
  const { addresses, isLoading, isSubmitting, error } = useAppSelector(
    (state) => state.addresses
  );

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [deletingAddress, setDeletingAddress] = useState<Address | null>(null);

  useEffect(() => {
    dispatch(fetchAddresses());
  }, [dispatch]);

  const handleOpenAdd = () => {
    dispatch(clearAddressError());
    setEditingAddress(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (address: Address) => {
    dispatch(clearAddressError());
    setEditingAddress(address);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingAddress(null);
  };

  const handleFormSubmit = async (values: CreateAddressPayload) => {
    if (editingAddress) {
      const result = await dispatch(
        updateAddress({ id: editingAddress._id, payload: values })
      );
      if (updateAddress.fulfilled.match(result)) {
        handleCloseForm();
      }
    } else {
      const result = await dispatch(createAddress(values));
      if (createAddress.fulfilled.match(result)) {
        handleCloseForm();
        if (selectable && onSelectAddress) {
          onSelectAddress(result.payload);
        }
      }
    }
  };

  const handleDeleteRequest = (address: Address) => {
    setDeletingAddress(address);
  };

  const handleConfirmDelete = async () => {
    if (!deletingAddress) return;
    await dispatch(deleteAddress(deletingAddress._id));
    setDeletingAddress(null);
  };

  const handleCancelDelete = () => {
    setDeletingAddress(null);
  };

  const handleSetDefault = async (address: Address) => {
    await dispatch(setDefaultAddress(address._id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h2 className="font-serif text-2xl sm:text-[28px] text-text-main font-normal">
          {title}
        </h2>
        {!isFormOpen && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-primary hover:bg-primary-hover text-white dark:text-[#171715] text-xs uppercase tracking-[0.16em] font-sans font-medium transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Address
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-sm border border-red-300 bg-red-50/70 text-red-700 text-sm font-sans">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isFormOpen && (
        <div className="bg-surface border border-border rounded-md shadow-[0_2px_12px_rgba(23,23,21,0.04)] p-6">
          <h3 className="font-serif text-xl text-text-main font-normal mb-4 pb-3 border-b border-border">
            {editingAddress ? 'Edit Address' : 'Add New Address'}
          </h3>
          <AddressForm
            initialAddress={editingAddress}
            isSubmitting={isSubmitting}
            onSubmit={handleFormSubmit}
            onCancel={handleCloseForm}
          />
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12 text-text-secondary gap-2.5">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          <span className="text-xs uppercase tracking-widest font-sans">
            Loading addresses...
          </span>
        </div>
      ) : addresses.length === 0 ? (
        <div className="bg-surface border border-border rounded-md p-10 text-center space-y-3">
          <MapPin className="w-8 h-8 mx-auto text-primary/70" />
          <p className="font-serif text-lg text-text-main">
            No saved addresses yet
          </p>
          <p className="text-sm text-text-secondary font-sans">
            Add a delivery address to speed up your checkout experience.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {addresses.map((address) => (
            <AddressCard
              key={address._id}
              address={address}
              selectable={selectable}
              isSelected={selectable && selectedAddressId === address._id}
              isSubmitting={isSubmitting}
              onSelect={onSelectAddress}
              onEdit={handleOpenEdit}
              onDelete={handleDeleteRequest}
              onSetDefault={handleSetDefault}
            />
          ))}
        </div>
      )}

      {deletingAddress && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[1px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-address-title"
        >
          <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 space-y-5">
            <div className="space-y-2">
              <h3
                id="delete-address-title"
                className="font-serif text-xl text-text-main font-medium"
              >
                Delete Address
              </h3>
              <p className="text-sm text-text-secondary font-sans leading-relaxed">
                Are you sure you want to delete the saved address for{' '}
                <span className="font-medium text-text-main">
                  {deletingAddress.fullName}
                </span>
                ? This action cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleCancelDelete}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-sm border border-border text-xs uppercase tracking-[0.14em] font-sans font-medium text-text-main hover:bg-bg transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-sm bg-red-600 text-white text-xs uppercase tracking-[0.14em] font-sans font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddressList;

