import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError.js';
import { config } from '../config/env.js';

export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const statusCode =
    err instanceof AppError
      ? err.statusCode
      : err.name === 'ValidationError' || err.name === 'CastError'
        ? 400
        : 500;
  const message = err.message || 'Internal Server Error';
  const isDevelopment = (process.env.NODE_ENV || config.env) === 'development';

  res.status(statusCode).json({
    success: false,
    message,
    ...(isDevelopment && err.stack ? { stack: err.stack } : {}),
  });
};


