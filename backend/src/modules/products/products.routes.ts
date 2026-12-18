import { Router } from 'express';
import { ROLES } from '../../constants/roles.js';
import { authenticate, authorize } from '../../middleware/auth.middleware.js';
import { uploadMultipleImages } from '../../middleware/upload.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  getPublicProductByIdOrSlug,
  getPublicProducts,
  updateProduct,
} from './products.controller.js';
import {
  createProductSchema,
  getProductsQuerySchema,
  getPublicProductsQuerySchema,
  productIdParamSchema,
  updateProductSchema,
} from './products.validation.js';

export const publicProductRoutes = Router();

publicProductRoutes.get('/', validate(getPublicProductsQuerySchema), getPublicProducts);
publicProductRoutes.get('/:identifier', getPublicProductByIdOrSlug);

const router = Router();

router.use(authenticate, authorize(ROLES.ADMIN, ROLES.SUPERADMIN));

router.get('/', validate(getProductsQuerySchema), getAllProducts);

router.get('/:id', validate(productIdParamSchema), getProductById);

router.post(
  '/',
  uploadMultipleImages('images', 5),
  validate(createProductSchema),
  createProduct
);

router.patch(
  '/:id',
  uploadMultipleImages('images', 5),
  validate(updateProductSchema),
  updateProduct
);

router.delete('/:id', validate(productIdParamSchema), deleteProduct);

export default router;
