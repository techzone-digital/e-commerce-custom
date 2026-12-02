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

