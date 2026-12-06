import { Router } from 'express';
import { ROLES } from '../../constants/roles.js';
import { authenticate, authorize } from '../../middleware/auth.middleware.js';
import { uploadMultipleImages } from '../../middleware/upload.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { createProduct, deleteProduct, getAllProducts } from './products.controller.js';
import { createProductSchema, getProductsQuerySchema } from './products.validation.js';

const router = Router();

router.use(authenticate, authorize(ROLES.ADMIN, ROLES.SUPERADMIN));

router.get('/', validate(getProductsQuerySchema), getAllProducts);

router.post(
  '/',
  uploadMultipleImages('images', 5),
  validate(createProductSchema),
  createProduct
);

router.delete('/:id', deleteProduct);

export default router;
