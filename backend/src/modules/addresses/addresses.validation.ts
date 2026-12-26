import { z } from 'zod';

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^\d{6}$/;

const addressIdSchema = z
  .string({ required_error: 'Address ID is required' })
  .trim()
  .regex(OBJECT_ID_REGEX, 'Invalid address ID format');

const addressBodyFields = {
  fullName: z
    .string({ required_error: 'Full name is required' })
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(80, 'Full name cannot exceed 80 characters'),
  phone: z
    .string({ required_error: 'Phone number is required' })
    .trim()
    .regex(
      INDIAN_PHONE_REGEX,
      'Phone number must be a valid 10-digit Indian mobile number'
    ),
  pincode: z
    .string({ required_error: 'Pincode is required' })
    .trim()
    .regex(PINCODE_REGEX, 'Pincode must be a valid 6-digit number'),
  addressLine1: z
    .string({ required_error: 'Address line 1 is required' })
    .trim()
    .min(1, 'Address line 1 is required')
    .max(200, 'Address line 1 cannot exceed 200 characters'),
  addressLine2: z
    .string()
    .trim()
    .max(200, 'Address line 2 cannot exceed 200 characters')
    .optional(),
  landmark: z
    .string()
    .trim()
    .max(120, 'Landmark cannot exceed 120 characters')
    .optional(),
  city: z
    .string({ required_error: 'City is required' })
    .trim()
    .min(1, 'City is required')
    .max(80, 'City cannot exceed 80 characters'),
  state: z
    .string({ required_error: 'State is required' })
    .trim()
    .min(1, 'State is required')
    .max(80, 'State cannot exceed 80 characters'),
  country: z
    .string()
    .trim()
    .min(1, 'Country cannot be empty')
    .max(80, 'Country cannot exceed 80 characters')
    .default('India')
    .optional(),
  isDefault: z.boolean().optional(),
};

export const createAddressSchema = z.object({
  body: z.object(addressBodyFields).strict(),
});

export const updateAddressSchema = z.object({
  params: z.object({
    id: addressIdSchema,
  }),
  body: z.object(addressBodyFields).partial().strict(),
});

export const addressIdParamSchema = z.object({
  params: z.object({
    id: addressIdSchema,
  }),
});

export type CreateAddressValidationInput = z.infer<typeof createAddressSchema>['body'];
export type UpdateAddressValidationInput = z.infer<typeof updateAddressSchema>['body'];
