import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  addCartItemSchema,
  mergeCartSchema,
  updateCartItemSchema,
  removeCartItemSchema,
} from './cart.validation.js';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeCart,
} from './cart.controller.js';

export const cartRoutes = Router();

cartRoutes.use(authenticate);

cartRoutes.get('/', getCart);
cartRoutes.post('/merge', validate(mergeCartSchema), mergeCart);
cartRoutes.post('/items', validate(addCartItemSchema), addToCart);
cartRoutes.patch('/items/:productId', validate(updateCartItemSchema), updateCartItem);
cartRoutes.delete('/items/:productId', validate(removeCartItemSchema), removeCartItem);
cartRoutes.delete('/', clearCart);
