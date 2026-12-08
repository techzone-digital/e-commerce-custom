import { Request, Response } from 'express';
import { AppError } from '../../utils/appError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as productsService from './products.service.js';
import {
  CreateProductInput,
  GetProductsQueryInput,
  GetPublicProductsQueryInput,
  UpdateProductInput,
} from './products.validation.js';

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
 * Get all active, non-deleted products with pagination, filtering, and sorting (Public)
 * Route: GET /api/v1/products
 */
export const getPublicProducts = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const query = res.locals.validatedQuery as GetPublicProductsQueryInput;
    const data = await productsService.getPublicProducts(query);

    res.status(200).json({
      success: true,
      message: 'Products fetched successfully.',
      data,
    });
  }
);

/**
 * Get a single active, non-deleted product by ID or slug (Public)
 * Route: GET /api/v1/products/:identifier
 */
export const getPublicProductByIdOrSlug = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const product = await productsService.getPublicProductByIdOrSlug(
      req.params.identifier as string
    );

    res.status(200).json({
      success: true,
      message: 'Product fetched successfully.',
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
 * Get a single product by ID (Admin / Superadmin)
 * Route: GET /api/v1/admin/products/:id
 */
export const getProductById = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const product = await productsService.getProductById(req.params.id as string);

    res.status(200).json({
      success: true,
      message: 'Product fetched successfully.',
      data: { product },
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

/**
 * Update an existing product (Admin / Superadmin)
 * Route: PATCH /api/v1/admin/products/:id
 */
export const updateProduct = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const files = Array.isArray(req.files) ? req.files : undefined;
    if (Object.keys(req.body).length === 0 && (!files || files.length === 0)) {
      throw new AppError('At least one field or image must be provided for update.', 400);
    }

    const product = await productsService.updateProduct(
      req.params.id as string,
      req.body as UpdateProductInput,
      files
    );

    res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      data: { product },
    });
  }
);
