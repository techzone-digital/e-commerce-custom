import { Router } from 'express';
import { ROLES } from '../../constants/roles.js';
import { authenticate, authorize } from '../../middleware/auth.middleware.js';
import { uploadMultipleImages } from '../../middleware/upload.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { createProduct } from './products.controller.js';
import { createProductSchema } from './products.validation.js';

const router = Router();

router.use(authenticate, authorize(ROLES.ADMIN, ROLES.SUPERADMIN));

router.post(
  '/',
  uploadMultipleImages('images', 5),
  validate(createProductSchema),
  createProduct
);

export default router;
