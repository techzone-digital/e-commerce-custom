import { Types } from 'mongoose';
import { Category } from '../categories/categories.model.js';
import { deleteImage, uploadImage } from '../../services/image.service.js';
import { AppError } from '../../utils/appError.js';
import { Product } from './products.model.js';
import { getNextSequence } from './counter.model.js';
import {
  CreateProductDTO,
  IProductDocument,
  IProductImage,
  PaginatedProductsResponse,
  ProductResponse,
} from './products.types.js';
import { GetProductsQueryInput } from './products.validation.js';

const PRODUCTS_IMAGE_FOLDER = 'shivam-crafts/products';
const MAX_PRODUCT_IMAGES = 5;
const PRODUCT_SKU_COUNTER_ID = 'product_sku';

const generateNextSku = async (): Promise<string> => {
  const seq = await getNextSequence(PRODUCT_SKU_COUNTER_ID);
  return `SC-${String(seq).padStart(6, '0')}`;
};

const generateSlug = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const assertValidObjectId = (id: string, label = 'ID'): void => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label} format.`, 400);
  }
};

const toPlainSpecifications = (
  specs: Map<string, string> | Record<string, string> | undefined
): Record<string, string> => {
  if (!specs) return {};
  if (specs instanceof Map) {
    return Object.fromEntries(specs.entries());
  }
  return specs;
};

export const toProductResponse = (doc: IProductDocument): ProductResponse => ({
  id: doc._id.toString(),
  name: doc.name,
  slug: doc.slug,
  sku: doc.sku,
  description: doc.description,
  categoryId: doc.categoryId.toString(),
  material: doc.material,
  price: doc.price,
  mrp: doc.mrp,
  images: doc.images.map((img) => ({ url: img.url, publicId: img.publicId })),
  fulfilmentType: doc.fulfilmentType,
  stockQuantity: doc.stockQuantity,
  productionTime: doc.productionTime,
  customisationAvailable: doc.customisationAvailable,
  customisationDetails: doc.customisationDetails,
  status: doc.status,
  isNew: doc.isNew,
  isFeatured: doc.isFeatured,
  specifications: toPlainSpecifications(doc.specifications),
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

const cleanupUploadedImages = async (images: IProductImage[]): Promise<void> => {
  if (images.length === 0) return;

  const results = await Promise.allSettled(
    images.map((img) => deleteImage(img.publicId))
  );

  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      console.warn(
        `[Product] Failed to rollback Cloudinary image (${images[index]?.publicId}):`,
        result.reason
      );
    }
  });
};

const resolveUniqueSlug = async (baseSlug: string): Promise<string> => {
  let candidate = baseSlug;
  let counter = 2;

  while (await Product.exists({ slug: candidate })) {
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }

  return candidate;
};

const isDuplicateKeyError = (
  err: unknown
): { isDuplicate: boolean; field?: string } => {
  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: number }).code === 11000
  ) {
    const keyPattern = (err as { keyPattern?: Record<string, unknown> }).keyPattern;
    const field = keyPattern ? Object.keys(keyPattern)[0] : undefined;
    return { isDuplicate: true, field };
  }
  return { isDuplicate: false };
};

export const createProduct = async (
  data: Omit<CreateProductDTO, 'images'>,
  files?: Express.Multer.File[]
): Promise<ProductResponse> => {
  assertValidObjectId(data.categoryId, 'category ID');

  const category = await Category.findById(data.categoryId);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }
  if (category.status !== 'active') {
    throw new AppError('Cannot assign a product to an inactive category.', 400);
  }

  if (!files || files.length === 0) {
    throw new AppError('At least one product image is required.', 400);
  }
  if (files.length > MAX_PRODUCT_IMAGES) {
    throw new AppError(`A product can have at most ${MAX_PRODUCT_IMAGES} images.`, 400);
  }

  const sku = await generateNextSku();

  let slug: string;
  if (data.slug) {
    slug = data.slug.trim().toLowerCase();
    const existingSlug = await Product.findOne({ slug });
    if (existingSlug) {
      throw new AppError('A product with this slug already exists.', 409);
    }
  } else {
    const baseSlug = generateSlug(data.name);
    if (!baseSlug) {
      throw new AppError('Unable to generate a valid slug from product name.', 400);
    }
    slug = await resolveUniqueSlug(baseSlug);
  }

  const uploadedImages: IProductImage[] = [];

  try {
    for (const file of files) {
      const uploaded = await uploadImage(file.buffer, {
        folder: PRODUCTS_IMAGE_FOLDER,
        mimeType: file.mimetype,
      });
      uploadedImages.push(uploaded);
    }
  } catch (uploadError) {
    await cleanupUploadedImages(uploadedImages);
    throw uploadError;
  }

  let createdProduct: IProductDocument | null = null;

  try {
    createdProduct = await Product.create({
      name: data.name.trim(),
      slug,
      sku,
      description: data.description?.trim() ?? '',
      categoryId: category._id,
      material: data.material,
      price: data.price,
      mrp: data.mrp,
      images: uploadedImages,
      fulfilmentType: data.fulfilmentType,
      stockQuantity: data.fulfilmentType === 'Ready to Ship' ? data.stockQuantity : null,
      productionTime: data.fulfilmentType === 'Made to Order' ? data.productionTime : null,
      customisationAvailable: data.customisationAvailable ?? false,
      customisationDetails: data.customisationDetails ?? null,
      status: data.status ?? 'draft',
      isNew: data.isNew ?? false,
      isFeatured: data.isFeatured ?? false,
      specifications: data.specifications ?? {},
    });

    const updatedCategory = await Category.findByIdAndUpdate(
      category._id,
      { $inc: { productCount: 1 } },
      { new: true }
    );
    if (!updatedCategory) {
      throw new AppError('Failed to update category product count.', 500);
    }

    return toProductResponse(createdProduct);
  } catch (dbError) {
    let productRollbackFailed = false;

    if (createdProduct) {
      try {
        await Product.findByIdAndDelete(createdProduct._id);
      } catch (rollbackErr) {
        productRollbackFailed = true;
        console.error(
          `[Product] CRITICAL CONSISTENCY ERROR: Failed to rollback product ${createdProduct._id.toString()} after category count failure:`,
          rollbackErr
        );
      }
    }

    if (!productRollbackFailed) {
      await cleanupUploadedImages(uploadedImages);
    }

    const dup = isDuplicateKeyError(dbError);
    if (dup.isDuplicate) {
      if (dup.field === 'sku') {
        throw new AppError('A product with this SKU already exists.', 409);
      }
      if (dup.field === 'slug') {
        throw new AppError('A product with this slug already exists.', 409);
      }
      throw new AppError('Duplicate product field value.', 409);
    }

    throw dbError;
  }
};

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORT_MAP: Record<GetProductsQueryInput['sort'], Record<string, 1 | -1>> = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
};

export const getAllProducts = async (
  query: GetProductsQueryInput
): Promise<PaginatedProductsResponse> => {
  const { page, limit, search, categoryId, fulfilmentType, status, sort } = query;

  const filter: Record<string, unknown> = {
    isDeleted: { $ne: true },
  };

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: regex }, { sku: regex }];
  }

  if (categoryId) {
    filter.categoryId = new Types.ObjectId(categoryId);
  }

  if (fulfilmentType) {
    filter.fulfilmentType = fulfilmentType;
  }

  if (status) {
    filter.status = status;
  }

  const skip = (page - 1) * limit;
  const sortOrder = SORT_MAP[sort];

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sortOrder).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map(toProductResponse),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const deleteProduct = async (id: string): Promise<void> => {
  assertValidObjectId(id, 'product ID');

  const product = await Product.findById(id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  if (product.isDeleted) {
    throw new AppError('Product is already deleted.', 400);
  }

  const deletedAt = new Date();
  product.isDeleted = true;
  product.deletedAt = deletedAt;
  await product.save();

  try {
    await Category.findOneAndUpdate(
      { _id: product.categoryId, productCount: { $gt: 0 } },
      { $inc: { productCount: -1 } },
      { new: true }
    );
  } catch (err) {
    try {
      product.isDeleted = false;
      product.deletedAt = null;
      await product.save();
    } catch (rollbackErr) {
      console.error(
        `[Product] CRITICAL CONSISTENCY ERROR: Failed to rollback soft delete for product ${product._id.toString()} after category count failure:`,
        rollbackErr
      );
    }
    throw err;
  }
};
