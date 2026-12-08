import mongoose from 'mongoose';
import { Category } from './categories.model.js';
import {
  CategoryResponse,
  CreateCategoryDTO,
  ICategoryDocument,
  UpdateCategoryDTO,
} from './categories.types.js';
import { AppError } from '../../utils/appError.js';
import { deleteImage, uploadImage } from '../../services/image.service.js';

const toCategoryResponse = (doc: ICategoryDocument): CategoryResponse => ({
  id: doc._id.toString(),
  name: doc.name,
  slug: doc.slug,
  description: doc.description,
  image: doc.image,
  imagePublicId: doc.imagePublicId ?? '',
  productCount: doc.productCount,
  displayOrder: doc.displayOrder,
  status: doc.status,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

const generateSlug = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

const assertValidObjectId = (id: string): void => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid category ID.', 400);
  }
};

export const createCategory = async (input: CreateCategoryDTO): Promise<CategoryResponse> => {
  const slug = input.slug ? input.slug : generateSlug(input.name);
  if (!slug) {
    throw new AppError('Unable to generate a valid slug from category name.', 400);
  }

  const existing = await Category.findOne({
    $or: [
      { name: { $regex: `^${input.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } },
      { slug },
    ],
  });

  if (existing) {
    throw new AppError('A category with this name or slug already exists.', 409);
  }

  const category = await Category.create({
    name: input.name,
    slug,
    description: input.description ?? '',
    image: input.image ?? '',
    displayOrder: input.displayOrder ?? 0,
    status: input.status ?? 'active',
  });

  return toCategoryResponse(category);
};

export const getAllCategories = async (): Promise<CategoryResponse[]> => {
  const categories = await Category.find().sort({ displayOrder: 1, createdAt: -1 });
  return categories.map(toCategoryResponse);
};

export const getPublicCategories = async (): Promise<CategoryResponse[]> => {
  const categories = await Category.find({ status: 'active' }).sort({
    displayOrder: 1,
    createdAt: -1,
  });
  return categories.map(toCategoryResponse);
};

export const getPublicCategoryBySlug = async (slug: string): Promise<CategoryResponse> => {
  const normalizedSlug = slug.trim().toLowerCase();
  const category = await Category.findOne({ slug: normalizedSlug, status: 'active' });
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  return toCategoryResponse(category);
};

export const getCategoryById = async (id: string): Promise<CategoryResponse> => {
  assertValidObjectId(id);

  const category = await Category.findById(id);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  return toCategoryResponse(category);
};

export const updateCategory = async (
  id: string,
  input: UpdateCategoryDTO
): Promise<CategoryResponse> => {
  assertValidObjectId(id);

  const category = await Category.findById(id);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  const nextSlug = input.slug ?? (input.name ? generateSlug(input.name) : undefined);

  if (input.name || nextSlug) {
    const conflictConditions: Record<string, unknown>[] = [];
    if (input.name) {
      conflictConditions.push({
        name: { $regex: `^${input.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
      });
    }
    if (nextSlug) {
      conflictConditions.push({ slug: nextSlug });
    }

    const existing = await Category.findOne({
      _id: { $ne: id },
      $or: conflictConditions,
    });

    if (existing) {
      throw new AppError('Another category with this name or slug already exists.', 409);
    }
  }

  if (input.name !== undefined) category.name = input.name;
  if (nextSlug !== undefined) category.slug = nextSlug;
  if (input.description !== undefined) category.description = input.description;
  if (input.image !== undefined) category.image = input.image;
  if (input.displayOrder !== undefined) category.displayOrder = input.displayOrder;
  if (input.status !== undefined) category.status = input.status;

  await category.save();

  return toCategoryResponse(category);
};

export const deleteCategory = async (id: string): Promise<void> => {
  assertValidObjectId(id);

  const category = await Category.findById(id);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  if (category.productCount > 0) {
    throw new AppError(
      'Cannot delete category while products are assigned to it.',
      409
    );
  }

  await category.deleteOne();

  if (category.imagePublicId) {
    try {
      await deleteImage(category.imagePublicId);
    } catch (cleanupError) {
      console.warn('[Category] Failed to delete category image from Cloudinary:', cleanupError);
    }
  }
};

export const uploadCategoryImage = async (
  id: string,
  file: Express.Multer.File
): Promise<CategoryResponse> => {
  assertValidObjectId(id);

  const category = await Category.findById(id);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  const oldPublicId = category.imagePublicId;
  const uploaded = await uploadImage(file.buffer, {
    folder: 'shivam-crafts/categories',
    mimeType: file.mimetype,
  });

  try {
    category.image = uploaded.url;
    category.imagePublicId = uploaded.publicId;
    await category.save();
  } catch (dbError) {
    try {
      await deleteImage(uploaded.publicId);
    } catch (cleanupError) {
      console.warn('[Category] Failed to clean up newly uploaded image after DB error:', cleanupError);
    }
    throw dbError;
  }

  if (oldPublicId && oldPublicId !== uploaded.publicId) {
    try {
      await deleteImage(oldPublicId);
    } catch (cleanupError) {
      console.warn('[Category] Failed to delete old Cloudinary image:', cleanupError);
    }
  }

  return toCategoryResponse(category);
};

export const removeCategoryImage = async (id: string): Promise<CategoryResponse> => {
  assertValidObjectId(id);

  const category = await Category.findById(id);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  if (category.imagePublicId) {
    try {
      await deleteImage(category.imagePublicId);
    } catch (cleanupError) {
      console.warn('[Category] Failed to delete category image from Cloudinary:', cleanupError);
    }
  }

  category.image = '';
  category.imagePublicId = '';
  await category.save();

  return toCategoryResponse(category);
};
