import * as Yup from 'yup';

const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^\d{6}$/;

export const addressValidationSchema = Yup.object({
  fullName: Yup.string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(80, 'Full name cannot exceed 80 characters')
    .required('Full name is required'),
  phone: Yup.string()
    .trim()
    .matches(
      INDIAN_PHONE_REGEX,
      'Phone number must be a valid 10-digit Indian mobile number'
    )
    .required('Phone number is required'),
  pincode: Yup.string()
    .trim()
    .matches(PINCODE_REGEX, 'Pincode must be a valid 6-digit number')
    .required('Pincode is required'),
  addressLine1: Yup.string()
    .trim()
    .max(200, 'Address line 1 cannot exceed 200 characters')
    .required('Address line 1 is required'),
  addressLine2: Yup.string()
    .trim()
    .max(200, 'Address line 2 cannot exceed 200 characters')
    .optional(),
  landmark: Yup.string()
    .trim()
    .max(120, 'Landmark cannot exceed 120 characters')
    .optional(),
  city: Yup.string()
    .trim()
    .max(80, 'City cannot exceed 80 characters')
    .required('City is required'),
  state: Yup.string()
    .trim()
    .max(80, 'State cannot exceed 80 characters')
    .required('State is required'),
  country: Yup.string()
    .trim()
    .max(80, 'Country cannot exceed 80 characters')
    .default('India')
    .required('Country is required'),
  isDefault: Yup.boolean().optional(),
});

