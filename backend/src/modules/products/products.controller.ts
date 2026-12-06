import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as productsService from './products.service.js';
import { CreateProductInput, GetProductsQueryInput } from './products.validation.js';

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

/**
 * Get all products with pagination, filtering, and sorting (Admin / Superadmin)
 * Route: GET /api/v1/admin/products
 */
export const getAllProducts = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const query = res.locals.validatedQuery as GetProductsQueryInput;
    const data = await productsService.getAllProducts(query);

    res.status(200).json({
      success: true,
      message: 'Products fetched successfully.',
      data,
    });
  }
);

/**
 * Soft delete a product (Admin / Superadmin)
 * Route: DELETE /api/v1/admin/products/:id
 */
export const deleteProduct = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    await productsService.deleteProduct(req.params.id as string);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
    });
  }
);
