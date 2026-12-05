import { NextFunction, Request, Response } from 'express';
import multer, { MulterError } from 'multer';
import { AppError } from '../utils/appError.js';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype.toLowerCase())) {
      cb(
        new AppError(
          'Unsupported image format. Allowed formats: JPEG, PNG, WebP, and AVIF.',
          400
        )
      );
      return;
    }
    cb(null, true);
  },
});

/**
 * Middleware to handle a single image file upload in memory.
 */
export const uploadSingleImage = (fieldName = 'image') => {
  const middleware = upload.single(fieldName);

  return (req: Request, res: Response, next: NextFunction): void => {
    middleware(req, res, (err: unknown) => {
      if (!err) {
        next();
        return;
      }

      if (err instanceof MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          next(new AppError('Image file size cannot exceed 5 MB.', 400));
          return;
        }
        next(new AppError(`File upload error: ${err.message}`, 400));
        return;
      }

      next(err);
    });
  };
};

/**
 * Middleware to handle multiple image file uploads in memory (max 5 images).
 */
export const uploadMultipleImages = (fieldName = 'images', maxCount = 5) => {
  const middleware = upload.array(fieldName, maxCount);

  return (req: Request, res: Response, next: NextFunction): void => {
    middleware(req, res, (err: unknown) => {
      if (!err) {
        next();
        return;
      }

      if (err instanceof MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          next(new AppError('Image file size cannot exceed 5 MB.', 400));
          return;
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          next(new AppError(`You can upload at most ${maxCount} images at a time.`, 400));
          return;
        }
        next(new AppError(`File upload error: ${err.message}`, 400));
        return;
      }

      next(err);
    });
  };
};

