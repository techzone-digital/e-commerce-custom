import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { uploadSingleImage } from '../../middleware/upload.middleware.js';
import { ROLES } from '../../constants/roles.js';
import {
  categoryIdParamSchema,
  createCategorySchema,
  updateCategorySchema,
} from './categories.validation.js';
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  getCategoryById,
  getPublicCategories,
  getPublicCategoryBySlug,
  removeCategoryImage,
  updateCategory,
  uploadCategoryImage,
} from './categories.controller.js';

export const publicCategoryRoutes = Router();

publicCategoryRoutes.get('/', getPublicCategories);
publicCategoryRoutes.get('/:slug', getPublicCategoryBySlug);

export const adminCategoryRoutes = Router();

// All category management routes require Admin or Superadmin authentication
adminCategoryRoutes.use(authenticate, authorize(ROLES.ADMIN, ROLES.SUPERADMIN));

adminCategoryRoutes.post('/', validate(createCategorySchema), createCategory);
adminCategoryRoutes.get('/', getAllCategories);
adminCategoryRoutes.get('/:id', validate(categoryIdParamSchema), getCategoryById);
adminCategoryRoutes.patch('/:id', validate(updateCategorySchema), updateCategory);
adminCategoryRoutes.delete('/:id', validate(categoryIdParamSchema), deleteCategory);
adminCategoryRoutes.post(
  '/:id/image',
  validate(categoryIdParamSchema),
  uploadSingleImage('image'),
  uploadCategoryImage
);
adminCategoryRoutes.delete(
  '/:id/image',
  validate(categoryIdParamSchema),
  removeCategoryImage
);
