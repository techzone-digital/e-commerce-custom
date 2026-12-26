import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  addressIdParamSchema,
  createAddressSchema,
  updateAddressSchema,
} from './addresses.validation.js';
import {
  createAddress,
  deleteAddress,
  getAddress,
  getAddresses,
  setDefaultAddress,
  updateAddress,
} from './addresses.controller.js';

export const addressRoutes = Router();

addressRoutes.use(authenticate);

addressRoutes.get('/', getAddresses);
addressRoutes.get('/:id', validate(addressIdParamSchema), getAddress);
addressRoutes.post('/', validate(createAddressSchema), createAddress);
addressRoutes.patch('/:id/default', validate(addressIdParamSchema), setDefaultAddress);
addressRoutes.patch('/:id', validate(updateAddressSchema), updateAddress);
addressRoutes.delete('/:id', validate(addressIdParamSchema), deleteAddress);
