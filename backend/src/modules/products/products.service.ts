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
import {
  GetProductsQueryInput,
  GetPublicProductsQueryInput,
  UpdateProductInput,
} from './products.validation.js';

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

  if (category.slug !== 'malai' && !data.material) {
    throw new AppError('Material is required for this category.', 400);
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

    const createdAt = createdProduct.updatedAt ?? new Date();
    const createdAtUpdate = await Product.collection.updateOne(
      { _id: createdProduct._id },
      { $set: { createdAt } }
    );
    if (createdAtUpdate.matchedCount !== 1) {
      throw new AppError('Failed to persist product creation timestamp.', 500);
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      category._id,
      { $inc: { productCount: 1 } },
      { new: true }
    );
    if (!updatedCategory) {
      throw new AppError('Failed to update category product count.', 500);
    }

    return {
      ...toProductResponse(createdProduct),
      createdAt,
    };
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

export const getProductById = async (id: string): Promise<ProductResponse> => {
  assertValidObjectId(id, 'product ID');

  const product = await Product.findOne({ _id: id, isDeleted: { $ne: true } });
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  return toProductResponse(product);
};

export const getPublicProducts = async (
  query: GetPublicProductsQueryInput
): Promise<PaginatedProductsResponse> => {
  const {
    page,
    limit,
    search,
    categoryId,
    material,
    fulfilmentType,
    customisationAvailable,
    isFeatured,
    isNew,
    minPrice,
    maxPrice,
    sort,
  } = query;

  const filter: Record<string, unknown> = {
    status: 'active',
    isDeleted: { $ne: true },
  };

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: regex }, { sku: regex }];
  }

  if (categoryId) {
    filter.categoryId = new Types.ObjectId(categoryId);
  }

  if (material && material.length > 0) {
    filter.material = material.length === 1 ? material[0] : { $in: material };
  }

  if (fulfilmentType && fulfilmentType.length > 0) {
    filter.fulfilmentType =
      fulfilmentType.length === 1 ? fulfilmentType[0] : { $in: fulfilmentType };
  }

  if (customisationAvailable !== undefined) {
    filter.customisationAvailable = customisationAvailable;
  }

  if (isFeatured !== undefined) {
    filter.isFeatured = isFeatured;
  }

  if (isNew !== undefined) {
    filter.isNew = isNew;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (minPrice !== undefined) priceFilter.$gte = minPrice;
    if (maxPrice !== undefined) priceFilter.$lte = maxPrice;
    filter.price = priceFilter;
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

export const getPublicProductByIdOrSlug = async (
  identifier: string
): Promise<ProductResponse> => {
  const trimmed = identifier.trim();
  const filter: Record<string, unknown> = {
    status: 'active',
    isDeleted: { $ne: true },
  };

  if (Types.ObjectId.isValid(trimmed)) {
    filter._id = trimmed;
  } else {
    filter.slug = trimmed.toLowerCase();
  }

  const product = await Product.findOne(filter);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  return toProductResponse(product);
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

export const updateProduct = async (
  id: string,
  data: UpdateProductInput,
  files?: Express.Multer.File[]
): Promise<ProductResponse> => {
  assertValidObjectId(id, 'product ID');

  const product = await Product.findById(id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }
  if (product.isDeleted) {
    throw new AppError('Cannot update a deleted product.', 400);
  }

  const oldCategoryId = product.categoryId.toString();
  let categoryChanged = false;
  let newCategoryId: Types.ObjectId | null = null;

  if (data.categoryId !== undefined && data.categoryId !== oldCategoryId) {
    assertValidObjectId(data.categoryId, 'category ID');
    const newCategory = await Category.findById(data.categoryId);
    if (!newCategory) {
      throw new AppError('Category not found.', 404);
    }
    if (newCategory.status !== 'active') {
      throw new AppError('Cannot assign a product to an inactive category.', 400);
    }
    if (newCategory.slug !== 'malai' && !(data.material ?? product.material)) {
      throw new AppError('Material is required for this category.', 400);
    }
    categoryChanged = true;
    newCategoryId = newCategory._id;
  }

  if (data.existingImages !== undefined) {
    const hasInvalidImage = data.existingImages.some(
      (submitted) =>
        !product.images.some(
          (current) => current.publicId === submitted.publicId && current.url === submitted.url
        )
    );
    if (hasInvalidImage) {
      throw new AppError('Invalid existing image reference.', 400);
    }
  }

  const keptImages: IProductImage[] =
    data.existingImages !== undefined
      ? data.existingImages
      : product.images.map((img) => ({ url: img.url, publicId: img.publicId }));

  const newFiles = files ?? [];
  const totalImagesCount = keptImages.length + newFiles.length;

  if (totalImagesCount === 0) {
    throw new AppError('At least one product image is required.', 400);
  }
  if (totalImagesCount > MAX_PRODUCT_IMAGES) {
    throw new AppError(`A product can have at most ${MAX_PRODUCT_IMAGES} images.`, 400);
  }

  const keptPublicIds = new Set(keptImages.map((img) => img.publicId));
  const removedImages = product.images.filter((img) => !keptPublicIds.has(img.publicId));

  const mergedPrice = data.price !== undefined ? data.price : product.price;
  const mergedMrp =
    data.mrp === null ? undefined : data.mrp !== undefined ? data.mrp : product.mrp;
  const mergedFulfilmentType =
    data.fulfilmentType !== undefined ? data.fulfilmentType : product.fulfilmentType;

  const mergedStockQuantity =
    data.fulfilmentType === 'Made to Order'
      ? null
      : data.stockQuantity !== undefined
        ? data.stockQuantity
        : product.stockQuantity;

  const mergedProductionTime =
    data.fulfilmentType === 'Ready to Ship'
      ? null
      : data.productionTime !== undefined
        ? data.productionTime
        : product.productionTime;

  if (mergedPrice <= 0) {
    throw new AppError('Price must be greater than zero.', 400);
  }
  if (mergedMrp !== undefined && mergedMrp < mergedPrice) {
    throw new AppError('MRP cannot be lower than price.', 400);
  }
  if (mergedFulfilmentType === 'Ready to Ship') {
    if (
      mergedStockQuantity === null ||
      mergedStockQuantity === undefined ||
      mergedStockQuantity < 0
    ) {
      throw new AppError(
        'Stock quantity is required and must be >= 0 for Ready to Ship products.',
        400
      );
    }
    if (mergedProductionTime !== null && mergedProductionTime !== undefined) {
      throw new AppError(
        'Production time must be null for Ready to Ship products.',
        400
      );
    }
  } else if (mergedFulfilmentType === 'Made to Order') {
    if (
      mergedProductionTime === null ||
      mergedProductionTime === undefined ||
      mergedProductionTime <= 0
    ) {
      throw new AppError(
        'Production time is required and must be > 0 for Made to Order products.',
        400
      );
    }
    if (mergedStockQuantity !== null && mergedStockQuantity !== undefined) {
      throw new AppError(
        'Stock quantity must be null for Made to Order products.',
        400
      );
    }
  }

  const uploadedImages: IProductImage[] = [];
  if (newFiles.length > 0) {
    try {
      for (const file of newFiles) {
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
  }

  if (data.name !== undefined) product.name = data.name.trim();
  if (data.slug !== undefined) product.slug = data.slug.trim().toLowerCase();
  if (data.sku !== undefined) product.sku = data.sku.trim().toUpperCase();
  if (data.description !== undefined) product.description = data.description.trim();
  if (categoryChanged && newCategoryId) product.categoryId = newCategoryId;
  if (data.material !== undefined) product.material = data.material;
  if (data.price !== undefined) product.price = data.price;
  if (data.mrp === null) {
    product.mrp = undefined;
  } else if (data.mrp !== undefined) {
    product.mrp = data.mrp;
  }
  if (data.existingImages !== undefined || newFiles.length > 0) {
    product.images = [...keptImages, ...uploadedImages];
  }
  if (data.fulfilmentType !== undefined) {
    product.fulfilmentType = data.fulfilmentType;
    if (data.fulfilmentType === 'Made to Order') {
      product.stockQuantity = null;
      if (data.productionTime !== undefined) product.productionTime = data.productionTime;
    } else if (data.fulfilmentType === 'Ready to Ship') {
      product.productionTime = null;
      if (data.stockQuantity !== undefined) product.stockQuantity = data.stockQuantity;
    }
  } else {
    if (data.stockQuantity !== undefined) product.stockQuantity = data.stockQuantity;
    if (data.productionTime !== undefined) product.productionTime = data.productionTime;
  }
  if (data.customisationAvailable !== undefined) {
    product.customisationAvailable = data.customisationAvailable;
    if (data.customisationAvailable === false) {
      product.customisationDetails = null;
    }
  }
  if (data.customisationDetails !== undefined && product.customisationAvailable !== false) {
    product.customisationDetails = data.customisationDetails;
  }
  if (data.status !== undefined) product.status = data.status;
  if (data.isNew !== undefined) product.isNew = data.isNew;
  if (data.isFeatured !== undefined) product.isFeatured = data.isFeatured;
  if (data.specifications !== undefined) product.specifications = data.specifications;

  try {
    await product.save();
  } catch (dbError) {
    await cleanupUploadedImages(uploadedImages);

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

  if (categoryChanged && newCategoryId) {
    let decrementedOld = false;
    try {
      const updatedOldCategory = await Category.findOneAndUpdate(
        { _id: oldCategoryId, productCount: { $gt: 0 } },
        { $inc: { productCount: -1 } },
        { new: true }
      );
      if (!updatedOldCategory) {
        throw new AppError('Failed to update old category product count.', 500);
      }
      decrementedOld = true;

      const updatedNewCategory = await Category.findByIdAndUpdate(
        newCategoryId,
        { $inc: { productCount: 1 } },
        { new: true }
      );
      if (!updatedNewCategory) {
        throw new AppError('Failed to update new category product count.', 500);
      }
    } catch (countError) {
      if (decrementedOld) {
        await Category.findByIdAndUpdate(oldCategoryId, { $inc: { productCount: 1 } }).catch(
          (err) => {
            console.error(
              `[Product] CRITICAL CONSISTENCY ERROR: Failed to rollback old category count for ${oldCategoryId}:`,
              err
            );
          }
        );
      }
      product.categoryId = new Types.ObjectId(oldCategoryId);
      await product.save().catch((err) => {
        console.error(
          `[Product] CRITICAL CONSISTENCY ERROR: Failed to rollback categoryId on product ${product._id.toString()}:`,
          err
        );
      });
      throw countError;
    }
  }

  if (removedImages.length > 0) {
    await cleanupUploadedImages(removedImages);
  }

  return toProductResponse(product);
};
