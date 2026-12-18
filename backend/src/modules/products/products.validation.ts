import { z } from 'zod';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const productMaterialSchema = z.enum(['Gold', 'Silver', 'Spadika'], {
  errorMap: () => ({ message: 'Material must be Gold, Silver, or Spadika' }),
});

const fulfilmentTypeSchema = z.enum(['Ready to Ship', 'Made to Order'], {
  errorMap: () => ({ message: 'Fulfilment type must be Ready to Ship or Made to Order' }),
});

const commaSeparatedEnumArray = <T extends [string, ...string[]]>(
  enumSchema: z.ZodEnum<T>
) =>
  z.preprocess((val) => {
    if (val === undefined || val === null || val === '') return undefined;
    const rawItems = Array.isArray(val) ? val : [val];
    const parsed = rawItems
      .flatMap((item) => (typeof item === 'string' ? item.split(',') : [item]))
      .map((item) => (typeof item === 'string' ? item.trim() : item))
      .filter((item) => item !== '');
    return parsed.length > 0 ? parsed : undefined;
  }, z.array(enumSchema).optional());

const productStatusSchema = z.enum(['active', 'inactive', 'draft'], {
  errorMap: () => ({ message: 'Status must be active, inactive, or draft' }),
});

const productImageSchema = z.object({
  url: z.string().trim().url('Image URL must be a valid URL'),
  publicId: z.string().trim().min(1, 'Image publicId is required'),
});

const productIdParams = z.object({
  id: z.string().regex(OBJECT_ID_REGEX, 'Invalid product ID format'),
});

const multipartBoolean = z.preprocess((val) => {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    const normalized = val.trim().toLowerCase();
    if (normalized === 'true') return true;
    if (normalized === 'false') return false;
  }
  return val;
}, z.boolean());

const multipartRequiredNumber = (requiredError: string, invalidTypeError: string) =>
  z.preprocess(
    (val) => {
      if (val === '' || val === undefined || val === null) return undefined;
      if (typeof val === 'string') {
        const parsed = Number(val);
        return Number.isNaN(parsed) ? val : parsed;
      }
      return val;
    },
    z.number({ required_error: requiredError, invalid_type_error: invalidTypeError })
  );

const multipartOptionalNumber = (invalidTypeError: string) =>
  z.preprocess(
    (val) => {
      if (val === '' || val === undefined || val === null) return undefined;
      if (typeof val === 'string') {
        const parsed = Number(val);
        return Number.isNaN(parsed) ? val : parsed;
      }
      return val;
    },
    z.number({ invalid_type_error: invalidTypeError }).optional()
  );

const multipartNullableOptionalNumber = (invalidTypeError: string) =>
  z.preprocess(
    (val) => {
      if (val === undefined) return undefined;
      if (val === null || val === '' || val === 'null') return null;
      if (typeof val === 'string') {
        const parsed = Number(val);
        return Number.isNaN(parsed) ? val : parsed;
      }
      return val;
    },
    z.number({ invalid_type_error: invalidTypeError }).gt(0, 'MRP must be greater than zero').nullable().optional()
  );

const multipartNullableInt = z.preprocess((val) => {
  if (val === null || val === undefined || val === '' || val === 'null') {
    return null;
  }
  if (typeof val === 'string') {
    const parsed = Number(val);
    return Number.isNaN(parsed) ? val : parsed;
  }
  return val;
}, z.number().int().nullable());

const multipartSpecifications = z.preprocess((val) => {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return {};
    try {
      return JSON.parse(trimmed) as unknown;
    } catch {
      return val;
    }
  }
  return val;
}, z.record(z.string().trim(), z.string().trim()));

const multipartExistingImages = z.preprocess((val) => {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return [];
    try {
      return JSON.parse(trimmed) as unknown;
    } catch {
      return val;
    }
  }
  return val;
}, z.array(productImageSchema).max(5, 'A product can have at most 5 images'));

export const createProductSchema = z.object({
  body: z
    .object({
      name: z
        .string({ required_error: 'Product name is required' })
        .trim()
        .min(2, 'Product name must be at least 2 characters')
        .max(150, 'Product name cannot exceed 150 characters'),
      slug: z
        .string()
        .trim()
        .toLowerCase()
        .regex(SLUG_REGEX, 'Slug must contain only lowercase letters, numbers, and hyphens')
        .optional(),
      description: z
        .string()
        .trim()
        .max(3000, 'Description cannot exceed 3000 characters')
        .optional(),
      categoryId: z
        .string({ required_error: 'Category ID is required' })
        .regex(OBJECT_ID_REGEX, 'Invalid category ID format'),
      material: productMaterialSchema.optional(),
      price: multipartRequiredNumber('Price is required', 'Price must be a number').pipe(
        z.number().gt(0, 'Price must be greater than zero')
      ),
      mrp: multipartOptionalNumber('MRP must be a number').pipe(
        z.number().gt(0, 'MRP must be greater than zero').optional()
      ),
      fulfilmentType: fulfilmentTypeSchema,
      stockQuantity: multipartNullableInt
        .refine((val) => val === null || val >= 0, 'Stock quantity cannot be negative')
        .optional(),
      productionTime: multipartNullableInt
        .refine((val) => val === null || val > 0, 'Production time must be greater than zero')
        .optional(),
      customisationAvailable: multipartBoolean.optional(),
      customisationDetails: z
        .string()
        .trim()
        .max(1000, 'Customisation details cannot exceed 1000 characters')
        .nullable()
        .optional(),
      status: productStatusSchema.optional(),
      isNew: multipartBoolean.optional(),
      isFeatured: multipartBoolean.optional(),
      specifications: multipartSpecifications.optional(),
    })
    .strict()
    .superRefine((data, ctx) => {
      if (
        data.mrp !== undefined &&
        data.mrp !== null &&
        data.price !== undefined &&
        data.mrp < data.price
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['mrp'],
          message: 'MRP cannot be lower than price',
        });
      }

      if (data.fulfilmentType === 'Ready to Ship') {
        if (data.stockQuantity === undefined || data.stockQuantity === null) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['stockQuantity'],
            message: 'Stock quantity is required for Ready to Ship products',
          });
        }
        if (data.productionTime !== undefined && data.productionTime !== null) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['productionTime'],
            message: 'Production time must be null for Ready to Ship products',
          });
        }
      }

      if (data.fulfilmentType === 'Made to Order') {
        if (data.productionTime === undefined || data.productionTime === null) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['productionTime'],
            message: 'Production time is required for Made to Order products',
          });
        }
        if (data.stockQuantity !== undefined && data.stockQuantity !== null) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['stockQuantity'],
            message: 'Stock quantity must be null for Made to Order products',
          });
        }
      }
    }),
});

export const updateProductSchema = z.object({
  params: productIdParams,
  body: z
    .object({
      name: z
        .string()
        .trim()
        .min(2, 'Product name must be at least 2 characters')
        .max(150, 'Product name cannot exceed 150 characters')
        .optional(),
      slug: z
        .string()
        .trim()
        .toLowerCase()
        .regex(SLUG_REGEX, 'Slug must contain only lowercase letters, numbers, and hyphens')
        .optional(),
      sku: z
        .string()
        .trim()
        .toUpperCase()
        .min(1, 'SKU cannot be empty')
        .max(60, 'SKU cannot exceed 60 characters')
        .optional(),
      description: z
        .string()
        .trim()
        .max(3000, 'Description cannot exceed 3000 characters')
        .optional(),
      categoryId: z.string().regex(OBJECT_ID_REGEX, 'Invalid category ID format').optional(),
      material: productMaterialSchema.optional(),
      price: multipartOptionalNumber('Price must be a number').pipe(
        z.number().gt(0, 'Price must be greater than zero').optional()
      ),
      mrp: multipartNullableOptionalNumber('MRP must be a number'),
      existingImages: multipartExistingImages.optional(),
      fulfilmentType: fulfilmentTypeSchema.optional(),
      stockQuantity: multipartNullableInt
        .refine((val) => val === null || val >= 0, 'Stock quantity cannot be negative')
        .optional(),
      productionTime: multipartNullableInt
        .refine((val) => val === null || val > 0, 'Production time must be greater than zero')
        .optional(),
      customisationAvailable: multipartBoolean.optional(),
      customisationDetails: z
        .string()
        .trim()
        .max(1000, 'Customisation details cannot exceed 1000 characters')
        .nullable()
        .optional(),
      status: productStatusSchema.optional(),
      isNew: multipartBoolean.optional(),
      isFeatured: multipartBoolean.optional(),
      specifications: multipartSpecifications.optional(),
    })
    .strict()
    .superRefine((data, ctx) => {
      if (
        data.mrp !== undefined &&
        data.mrp !== null &&
        data.price !== undefined &&
        data.mrp < data.price
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['mrp'],
          message: 'MRP cannot be lower than price',
        });
      }

      if (data.fulfilmentType === 'Ready to Ship' && data.stockQuantity === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['stockQuantity'],
          message: 'Stock quantity cannot be null for Ready to Ship products',
        });
      }

      if (data.fulfilmentType === 'Made to Order' && data.productionTime === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['productionTime'],
          message: 'Production time cannot be null for Made to Order products',
        });
      }
    }),
});

export const productIdParamSchema = z.object({
  params: productIdParams,
});

export const getProductsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1, 'Page must be at least 1').default(1),
    limit: z.coerce
      .number()
      .int()
      .min(1, 'Limit must be at least 1')
      .max(100, 'Limit cannot exceed 100')
      .default(10),
    search: z.string().trim().optional(),
    categoryId: z.string().regex(OBJECT_ID_REGEX, 'Invalid category ID format').optional(),
    fulfilmentType: fulfilmentTypeSchema.optional(),
    status: productStatusSchema.optional(),
    sort: z.enum(['newest', 'oldest', 'price-asc', 'price-desc']).default('newest'),
  }),
});

export const getPublicProductsQuerySchema = z.object({
  query: z
    .object({
      page: z.coerce.number().int().min(1, 'Page must be at least 1').default(1),
      limit: z.coerce
        .number()
        .int()
        .min(1, 'Limit must be at least 1')
        .max(100, 'Limit cannot exceed 100')
        .default(10),
      search: z.string().trim().optional(),
      categoryId: z.string().regex(OBJECT_ID_REGEX, 'Invalid category ID format').optional(),
      material: commaSeparatedEnumArray(productMaterialSchema),
      fulfilmentType: commaSeparatedEnumArray(fulfilmentTypeSchema),
      customisationAvailable: multipartBoolean.optional(),
      isFeatured: multipartBoolean.optional(),
      isNew: multipartBoolean.optional(),
      minPrice: z.coerce.number().min(0, 'Minimum price cannot be negative').optional(),
      maxPrice: z.coerce.number().min(0, 'Maximum price cannot be negative').optional(),
      sort: z.enum(['newest', 'oldest', 'price-asc', 'price-desc']).default('newest'),
    })
    .strict()
    .refine(
      (data) =>
        data.minPrice === undefined ||
        data.maxPrice === undefined ||
        data.minPrice <= data.maxPrice,
      {
        message: 'Minimum price cannot be greater than maximum price',
        path: ['minPrice'],
      }
    ),
});

export type CreateProductInput = z.infer<typeof createProductSchema>['body'];
export type UpdateProductInput = z.infer<typeof updateProductSchema>['body'];
export type GetProductsQueryInput = z.infer<typeof getProductsQuerySchema>['query'];
export type GetPublicProductsQueryInput = z.infer<typeof getPublicProductsQuerySchema>['query'];
