import { UploadApiOptions, UploadApiResponse } from 'cloudinary';
import { cloudinary } from '../config/cloudinary.js';
import { AppError } from '../utils/appError.js';

const ALLOWED_IMAGE_FORMATS = ['jpg', 'jpeg', 'png', 'webp', 'avif'];
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

export interface UploadedImageResult {
  url: string;
  publicId: string;
}

export interface UploadImageOptions {
  folder?: string;
  mimeType?: string;
}

const uploadBufferToCloudinary = (
  buffer: Buffer,
  options: UploadApiOptions
): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error || !result) {
        reject(error ?? new Error('Cloudinary upload returned no result.'));
        return;
      }
      resolve(result);
    });

    stream.end(buffer);
  });
};

/**
 * Upload an image (Buffer or file path/data URI) to Cloudinary.
 */
export const uploadImage = async (
  file: Buffer | string,
  options: UploadImageOptions = {}
): Promise<UploadedImageResult> => {
  const isBuffer = Buffer.isBuffer(file);
  if ((isBuffer && file.length === 0) || (!isBuffer && file.trim().length === 0)) {
    throw new AppError('Image file is required.', 400);
  }

  if (options.mimeType && !ALLOWED_MIME_TYPES.has(options.mimeType.toLowerCase())) {
    throw new AppError(
      'Unsupported image format. Allowed formats: jpg, jpeg, png, webp, avif.',
      400
    );
  }

  const uploadOptions: UploadApiOptions = {
    folder: options.folder?.trim() || 'shivam-crafts',
    resource_type: 'image',
    allowed_formats: ALLOWED_IMAGE_FORMATS,
  };

  try {
    const result = isBuffer
      ? await uploadBufferToCloudinary(file, uploadOptions)
      : await cloudinary.uploader.upload(file.trim(), uploadOptions);

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    const message = error instanceof Error ? error.message : 'Unknown upload error';
    console.error('[ImageService] Cloudinary upload failed:', message);
    throw new AppError('Failed to upload image. Please try again later.', 502);
  }
};

/**
 * Delete an image from Cloudinary by its public ID.
 */
export const deleteImage = async (publicId: string): Promise<void> => {
  const trimmedId = publicId?.trim();
  if (!trimmedId) {
    throw new AppError('Image public ID is required.', 400);
  }

  try {
    const result = await cloudinary.uploader.destroy(trimmedId, {
      resource_type: 'image',
    });

    if (result?.result === 'not found') {
      throw new AppError('Image not found on Cloudinary.', 404);
    }

    if (result?.result !== 'ok') {
      throw new AppError('Failed to delete image from Cloudinary.', 502);
    }
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    const message = error instanceof Error ? error.message : 'Unknown deletion error';
    console.error('[ImageService] Cloudinary deletion failed:', message);
    throw new AppError('Failed to delete image. Please try again later.', 502);
  }
};

