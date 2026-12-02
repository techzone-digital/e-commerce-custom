import { z } from 'zod';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const categoryStatusSchema = z.enum(['active', 'inactive'], {
  errorMap: () => ({ message: 'Status must be either active or inactive' }),
});

const categoryIdParams = z.object({
  id: z.string().regex(OBJECT_ID_REGEX, 'Invalid category ID format'),
});

export const createCategorySchema = z.object({
  body: z
    .object({
      name: z
        .string({ required_error: 'Category name is required' })
        .trim()
        .min(2, 'Category name must be at least 2 characters')
        .max(80, 'Category name cannot exceed 80 characters'),
      slug: z
        .string()
        .trim()
        .toLowerCase()
        .regex(SLUG_REGEX, 'Slug must contain only lowercase letters, numbers, and hyphens')
        .optional(),
      description: z
        .string()
        .trim()
        .max(500, 'Description cannot exceed 500 characters')
        .optional(),
      image: z.string().trim().optional(),
      displayOrder: z.number().int().min(0, 'Display order cannot be negative').optional(),
      status: categoryStatusSchema.optional(),
    })
    .strict(),
});

export const updateCategorySchema = z.object({
  params: categoryIdParams,
  body: z
    .object({
      name: z
        .string()
        .trim()
        .min(2, 'Category name must be at least 2 characters')
        .max(80, 'Category name cannot exceed 80 characters')
        .optional(),
      slug: z
        .string()
        .trim()
        .toLowerCase()
        .regex(SLUG_REGEX, 'Slug must contain only lowercase letters, numbers, and hyphens')
        .optional(),
      description: z
        .string()
        .trim()
        .max(500, 'Description cannot exceed 500 characters')
        .optional(),
      image: z.string().trim().optional(),
      displayOrder: z.number().int().min(0, 'Display order cannot be negative').optional(),
      status: categoryStatusSchema.optional(),
    })
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
});

export const categoryIdParamSchema = z.object({
  params: categoryIdParams,
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>['body'];
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>['body'];
