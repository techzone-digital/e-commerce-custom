import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as productsService from './products.service.js';
import { CreateProductInput } from './products.validation.js';

/**
 * Create a new product (Admin / Superadmin)
 * Route: POST /api/v1/admin/products
 */
export const createProduct = asyncHandler(
  async (req: Request<{}, {}, CreateProductInput>, res: Response): Promise<void> => {
    const files = Array.isArray(req.files) ? req.files : undefined;
    const product = await productsService.createProduct(req.body, files);

    res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      data: { product },
    });
  }
);
