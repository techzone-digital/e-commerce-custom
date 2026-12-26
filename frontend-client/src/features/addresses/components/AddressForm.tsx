import React from 'react';
import { useFormik } from 'formik';
import { Loader2 } from 'lucide-react';
import { Address, CreateAddressPayload } from '../types/address.types';
import { addressValidationSchema } from '../validation/address.validation';

export interface AddressFormProps {
  initialAddress?: Address | null;
  isSubmitting?: boolean;
  submitLabel?: string;
  onSubmit: (values: CreateAddressPayload) => Promise<void> | void;
  onCancel: () => void;
}

export const AddressForm: React.FC<AddressFormProps> = ({
  initialAddress,
  isSubmitting = false,
  submitLabel,
  onSubmit,
  onCancel,
}) => {
  const isEditMode = Boolean(initialAddress);

  const formik = useFormik<CreateAddressPayload>({
    enableReinitialize: true,
    initialValues: {
      fullName: initialAddress?.fullName ?? '',
      phone: initialAddress?.phone ?? '',
      pincode: initialAddress?.pincode ?? '',
      addressLine1: initialAddress?.addressLine1 ?? '',
      addressLine2: initialAddress?.addressLine2 ?? '',
      landmark: initialAddress?.landmark ?? '',
      city: initialAddress?.city ?? '',
      state: initialAddress?.state ?? '',
      country: initialAddress?.country ?? 'India',
      isDefault: initialAddress?.isDefault ?? false,
    },
    validationSchema: addressValidationSchema,
    onSubmit: async (values) => {
      const cleaned: CreateAddressPayload = {
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
        pincode: values.pincode.trim(),
        addressLine1: values.addressLine1.trim(),
        city: values.city.trim(),
        state: values.state.trim(),
        country: values.country?.trim() || 'India',
        isDefault: Boolean(values.isDefault),
      };
      if (values.addressLine2?.trim()) {
        cleaned.addressLine2 = values.addressLine2.trim();
      }
      if (values.landmark?.trim()) {
        cleaned.landmark = values.landmark.trim();
      }
      await onSubmit(cleaned);
    },
  });

  const inputClass = (field: keyof CreateAddressPayload) =>
    `w-full px-3.5 py-2.5 text-sm font-sans bg-bg text-text-main border rounded-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors ${
      formik.touched[field] && formik.errors[field]
        ? 'border-red-500'
        : 'border-border'
    }`;

  const renderError = (field: keyof CreateAddressPayload) =>
    formik.touched[field] && formik.errors[field] ? (
      <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-sans">
        {String(formik.errors[field])}
      </p>
    ) : null;

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="fullName"
            className="block text-xs uppercase tracking-wider text-text-secondary font-sans mb-1.5"
          >
            Full Name *
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            placeholder="e.g. Aarav Sharma"
            value={formik.values.fullName}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={inputClass('fullName')}
          />
          {renderError('fullName')}
        </div>

        <div>
          <label
            htmlFor="phone"
            className="block text-xs uppercase tracking-wider text-text-secondary font-sans mb-1.5"
          >
            Mobile Number *
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            maxLength={10}
            placeholder="10-digit mobile number"
            value={formik.values.phone}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={inputClass('phone')}
          />
          {renderError('phone')}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="pincode"
            className="block text-xs uppercase tracking-wider text-text-secondary font-sans mb-1.5"
          >
            Pincode *
          </label>
          <input
            id="pincode"
            name="pincode"
            type="text"
            maxLength={6}
            placeholder="6-digit pincode"
            value={formik.values.pincode}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={inputClass('pincode')}
          />
          {renderError('pincode')}
        </div>

        <div>
          <label
            htmlFor="country"
            className="block text-xs uppercase tracking-wider text-text-secondary font-sans mb-1.5"
          >
            Country *
          </label>
          <input
            id="country"
            name="country"
            type="text"
            placeholder="India"
            value={formik.values.country}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={inputClass('country')}
          />
          {renderError('country')}
        </div>
      </div>

      <div>
        <label
          htmlFor="addressLine1"
          className="block text-xs uppercase tracking-wider text-text-secondary font-sans mb-1.5"
        >
          Address Line 1 *
        </label>
        <input
          id="addressLine1"
          name="addressLine1"
          type="text"
          placeholder="House / Flat No., Building, Street"
          value={formik.values.addressLine1}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className={inputClass('addressLine1')}
        />
        {renderError('addressLine1')}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="addressLine2"
            className="block text-xs uppercase tracking-wider text-text-secondary font-sans mb-1.5"
          >
            Address Line 2 (Optional)
          </label>
          <input
            id="addressLine2"
            name="addressLine2"
            type="text"
            placeholder="Area, Colony, Sector"
            value={formik.values.addressLine2}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={inputClass('addressLine2')}
          />
          {renderError('addressLine2')}
        </div>

        <div>
          <label
            htmlFor="landmark"
            className="block text-xs uppercase tracking-wider text-text-secondary font-sans mb-1.5"
          >
            Landmark (Optional)
          </label>
          <input
            id="landmark"
            name="landmark"
            type="text"
            placeholder="Near temple, metro, etc."
            value={formik.values.landmark}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={inputClass('landmark')}
          />
          {renderError('landmark')}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="city"
            className="block text-xs uppercase tracking-wider text-text-secondary font-sans mb-1.5"
          >
            City *
          </label>
          <input
            id="city"
            name="city"
            type="text"
            placeholder="e.g. Bengaluru"
            value={formik.values.city}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={inputClass('city')}
          />
          {renderError('city')}
        </div>

        <div>
          <label
            htmlFor="state"
            className="block text-xs uppercase tracking-wider text-text-secondary font-sans mb-1.5"
          >
            State *
          </label>
          <input
            id="state"
            name="state"
            type="text"
            placeholder="e.g. Karnataka"
            value={formik.values.state}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={inputClass('state')}
          />
          {renderError('state')}
        </div>
      </div>

      <div className="flex items-center gap-2.5 pt-1">
        <input
          id="isDefault"
          name="isDefault"
          type="checkbox"
          checked={Boolean(formik.values.isDefault)}
          onChange={formik.handleChange}
          className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
        />
        <label
          htmlFor="isDefault"
          className="text-sm text-text-main font-sans cursor-pointer"
        >
          Set as default delivery address
        </label>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-5 py-2.5 rounded-sm border border-border text-xs uppercase tracking-[0.18em] text-text-secondary hover:text-text-main transition-colors font-sans disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-sm bg-primary text-white text-xs uppercase tracking-[0.18em] font-sans font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {submitLabel ?? (isEditMode ? 'Update Address' : 'Save Address')}
        </button>
      </div>
    </form>
  );
};

export default AddressForm;

