import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { AppError } from '../../utils/appError.js';
import * as categoriesService from './categories.service.js';
import { CreateCategoryInput, UpdateCategoryInput } from './categories.validation.js';

/**
 * Create a new category (Admin / Superadmin)
 * Route: POST /api/v1/admin/categories
 */
export const createCategory = asyncHandler(
  async (req: Request<{}, {}, CreateCategoryInput>, res: Response): Promise<void> => {
    const category = await categoriesService.createCategory(req.body);

    res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      data: { category },
    });
  }
);

/**
 * Get all active categories (Public)
 * Route: GET /api/v1/categories
 */
export const getPublicCategories = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const categories = await categoriesService.getPublicCategories();

    res.status(200).json({
      success: true,
      data: { categories },
    });
  }
);

/**
 * Get a single active category by slug (Public)
 * Route: GET /api/v1/categories/:slug
 */
export const getPublicCategoryBySlug = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const category = await categoriesService.getPublicCategoryBySlug(req.params.slug);

    res.status(200).json({
      success: true,
      data: { category },
    });
  }
);

/**
 * Get all categories (Admin / Superadmin)
 * Route: GET /api/v1/admin/categories
 */
export const getAllCategories = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const categories = await categoriesService.getAllCategories();

    res.status(200).json({
      success: true,
      data: { categories },
    });
  }
);

/**
 * Get a single category by ID (Admin / Superadmin)
 * Route: GET /api/v1/admin/categories/:id
 */
export const getCategoryById = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const category = await categoriesService.getCategoryById(req.params.id);

    res.status(200).json({
      success: true,
      data: { category },
    });
  }
);

/**
 * Update a category by ID (Admin / Superadmin)
 * Route: PATCH /api/v1/admin/categories/:id
 */
export const updateCategory = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const category = await categoriesService.updateCategory(
      req.params.id,
      req.body as UpdateCategoryInput
    );

    res.status(200).json({
      success: true,
      message: 'Category updated successfully.',
      data: { category },
    });
  }
);

/**
 * Delete a category by ID (Admin / Superadmin)
 * Route: DELETE /api/v1/admin/categories/:id
 */
export const deleteCategory = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    await categoriesService.deleteCategory(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully.',
    });
  }
);

/**
 * Upload or replace a category image (Admin / Superadmin)
 * Route: POST /api/v1/admin/categories/:id/image
 */
export const uploadCategoryImage = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.file) {
      throw new AppError('Image file is required.', 400);
    }

    const category = await categoriesService.uploadCategoryImage(req.params.id, req.file);

    res.status(200).json({
      success: true,
      message: 'Category image uploaded successfully.',
      data: { category },
    });
  }
);

/**
 * Remove a category image (Admin / Superadmin)
 * Route: DELETE /api/v1/admin/categories/:id/image
 */
export const removeCategoryImage = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const category = await categoriesService.removeCategoryImage(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Category image removed successfully.',
      data: { category },
    });
  }
);
