import { z } from 'zod';

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const productIdSchema = z
  .string({ required_error: 'Product ID is required' })
  .trim()
  .regex(OBJECT_ID_REGEX, 'Invalid product ID format');

const quantitySchema = z
  .number({
    required_error: 'Quantity is required',
    invalid_type_error: 'Quantity must be a number',
  })
  .int('Quantity must be an integer')
  .min(1, 'Quantity must be at least 1');

export const productIdParamsSchema = z.object({
  params: z.object({
    productId: productIdSchema,
  }),
});

export const addCartItemSchema = z.object({
  body: z
    .object({
      productId: productIdSchema,
      quantity: quantitySchema,
    })
    .strict(),
});

export const updateCartItemSchema = z.object({
  params: z.object({
    productId: productIdSchema,
  }),
  body: z
    .object({
      quantity: quantitySchema,
    })
    .strict(),
});

export const removeCartItemSchema = productIdParamsSchema;

export const mergeCartSchema = z.object({
  body: z
    .object({
      mergeId: z
        .string({ required_error: 'Merge ID is required' })
        .trim()
        .min(1, 'Merge ID is required'),
      items: z
        .array(
          z
            .object({
              productId: productIdSchema,
              quantity: quantitySchema,
            })
            .strict()
        )
        .max(50, 'Cannot merge more than 50 items at once'),
    })
    .strict(),
});

export type AddCartItemInput = z.infer<typeof addCartItemSchema>['body'];
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>['body'];
export type MergeCartInput = z.infer<typeof mergeCartSchema>['body'];
