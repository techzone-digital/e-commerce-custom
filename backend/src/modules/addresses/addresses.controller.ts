import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { AppError } from '../../utils/appError.js';
import * as addressService from './addresses.service.js';
import {
  CreateAddressValidationInput,
  UpdateAddressValidationInput,
} from './addresses.validation.js';

const getAuthenticatedUserId = (req: Request): string => {
  if (!req.user?.id) {
    throw new AppError('Authentication required.', 401);
  }
  return req.user.id;
};

/**
 * Get all addresses for the authenticated user
 * Route: GET /api/v1/addresses
 */
export const getAddresses = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = getAuthenticatedUserId(req);
    const addresses = await addressService.getUserAddresses(userId);

    res.status(200).json({
      success: true,
      data: { addresses },
    });
  }
);

/**
 * Get a single address by ID
 * Route: GET /api/v1/addresses/:id
 */
export const getAddress = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = getAuthenticatedUserId(req);
    const address = await addressService.getAddressById(userId, req.params.id);

    res.status(200).json({
      success: true,
      data: { address },
    });
  }
);

/**
 * Create a new address
 * Route: POST /api/v1/addresses
 */
export const createAddress = asyncHandler(
  async (
    req: Request<{}, {}, CreateAddressValidationInput>,
    res: Response
  ): Promise<void> => {
    const userId = getAuthenticatedUserId(req);
    const address = await addressService.createAddress(userId, req.body);

    res.status(201).json({
      success: true,
      message: 'Address created successfully.',
      data: { address },
    });
  }
);

/**
 * Update an existing address
 * Route: PATCH /api/v1/addresses/:id
 */
export const updateAddress = asyncHandler(
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const userId = getAuthenticatedUserId(req);
    const address = await addressService.updateAddress(
      userId,
      req.params.id,
      req.body as UpdateAddressValidationInput
    );

    res.status(200).json({
      success: true,
      message: 'Address updated successfully.',
      data: { address },
    });
  }
);

/**
 * Delete an address
 * Route: DELETE /api/v1/addresses/:id
 */
export const deleteAddress = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = getAuthenticatedUserId(req);
    const result = await addressService.deleteAddress(userId, req.params.id);

    res.status(200).json({
      success: true,
      message: 'Address deleted successfully.',
      data: result,
    });
  }
);

/**
 * Set an address as the default delivery address
 * Route: PATCH /api/v1/addresses/:id/default
 */
export const setDefaultAddress = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = getAuthenticatedUserId(req);
    const address = await addressService.setDefaultAddress(
      userId,
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: 'Default address updated successfully.',
      data: { address },
    });
  }
);
