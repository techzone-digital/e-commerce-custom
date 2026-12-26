import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { AppError } from '../../utils/appError.js';
import * as cartService from './cart.service.js';
import {
  AddCartItemInput,
  MergeCartInput,
  UpdateCartItemInput,
} from './cart.validation.js';

const getAuthenticatedUserId = (req: Request): string => {
  if (!req.user?.id) {
    throw new AppError('Authentication required.', 401);
  }
  return req.user.id;
};

/**
 * Get authenticated user's cart
 * Route: GET /api/v1/cart
 */
export const getCart = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = getAuthenticatedUserId(req);
    const cart = await cartService.getCart(userId);

    res.status(200).json({
      success: true,
      data: { cart },
    });
  }
);

/**
 * Add product to cart (or increment quantity)
 * Route: POST /api/v1/cart/items
 */
export const addToCart = asyncHandler(
  async (
    req: Request<{}, {}, AddCartItemInput>,
    res: Response
  ): Promise<void> => {
    const userId = getAuthenticatedUserId(req);
    const { productId, quantity } = req.body;
    const cart = await cartService.addToCart(userId, productId, quantity);

    res.status(200).json({
      success: true,
      message: 'Item added to cart.',
      data: { cart },
    });
  }
);

/**
 * Update cart item quantity
 * Route: PATCH /api/v1/cart/items/:productId
 */
export const updateCartItem = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = getAuthenticatedUserId(req);
    const { productId } = req.params;
    const { quantity } = req.body as UpdateCartItemInput;
    const cart = await cartService.updateCartItem(userId, productId, quantity);

    res.status(200).json({
      success: true,
      message: 'Cart item updated.',
      data: { cart },
    });
  }
);

/**
 * Remove item from cart
 * Route: DELETE /api/v1/cart/items/:productId
 */
export const removeCartItem = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = getAuthenticatedUserId(req);
    const { productId } = req.params;
    const cart = await cartService.removeCartItem(userId, productId);

    res.status(200).json({
      success: true,
      message: 'Item removed from cart.',
      data: { cart },
    });
  }
);

/**
 * Clear all items from cart
 * Route: DELETE /api/v1/cart
 */
export const clearCart = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = getAuthenticatedUserId(req);
    const cart = await cartService.clearCart(userId);

    res.status(200).json({
      success: true,
      message: 'Cart cleared.',
      data: { cart },
    });
  }
);

/**
 * Merge guest cart items into authenticated user's cart
 * Route: POST /api/v1/cart/merge
 */
export const mergeCart = asyncHandler(
  async (req: Request<{}, {}, MergeCartInput>, res: Response): Promise<void> => {
    const userId = getAuthenticatedUserId(req);
    const { items, mergeId } = req.body;
    const { cart, warnings } = await cartService.mergeCart(userId, items, mergeId);

    res.status(200).json({
      success: true,
      message: 'Cart merged.',
      data: { cart, warnings },
    });
  }
);
