import mongoose, { ClientSession, Types } from 'mongoose';
import { AppError } from '../../utils/appError.js';
import { Product } from '../products/products.model.js';
import { IProductDocument } from '../products/products.types.js';
import { Cart } from './cart.model.js';
import { ICartDocument } from './cart.types.js';
import { CartMergeIdempotency } from './cartMergeIdempotency.model.js';

const PRODUCT_POPULATE_FIELDS =
  'name slug sku price mrp images fulfilmentType stockQuantity productionTime status isDeleted';

const validateProductForCart = async (
  productId: string,
  requestedQuantity: number
): Promise<IProductDocument> => {
  const product = await Product.findOne({
    _id: productId,
    isDeleted: { $ne: true },
  });

  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  if (product.status !== 'active') {
    throw new AppError('This product is currently unavailable.', 400);
  }

  if (product.fulfilmentType === 'Ready to Ship') {
    if (product.stockQuantity === null || product.stockQuantity <= 0) {
      throw new AppError('This product is currently out of stock.', 400);
    }
    if (requestedQuantity > product.stockQuantity) {
      throw new AppError(
        `Only ${product.stockQuantity} unit(s) available in stock.`,
        400
      );
    }
  }

  return product;
};

const formatPopulatedCart = (cart: ICartDocument | null, userId: string) => {
  if (!cart) {
    return {
      id: '',
      userId,
      items: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  const validItems = cart.items
    .filter((item) => {
      const prod = item.productId as unknown as IProductDocument | null;
      return (
        prod &&
        typeof prod === 'object' &&
        'status' in prod &&
        prod.status === 'active' &&
        !prod.isDeleted
      );
    })
    .map((item) => {
      const prod = item.productId as unknown as IProductDocument;
      return {
        productId: prod._id.toString(),
        quantity: item.quantity,
        product: {
          id: prod._id.toString(),
          name: prod.name,
          slug: prod.slug,
          sku: prod.sku,
          price: prod.price,
          mrp: prod.mrp,
          images: prod.images,
          fulfilmentType: prod.fulfilmentType,
          stockQuantity: prod.stockQuantity,
          productionTime: prod.productionTime,
          status: prod.status,
        },
      };
    });

  return {
    id: cart._id.toString(),
    userId: cart.userId.toString(),
    items: validItems,
    createdAt: cart.createdAt,
    updatedAt: cart.updatedAt,
  };
};

const getPopulatedCartByUserId = async (
  userId: string,
  session?: ClientSession
) => {
  const query = Cart.findOne({ userId }).populate({
    path: 'items.productId',
    select: PRODUCT_POPULATE_FIELDS,
  });
  if (session) {
    query.session(session);
  }
  const cart = await query;
  return formatPopulatedCart(cart, userId);
};

export const getCart = async (userId: string) => {
  return getPopulatedCartByUserId(userId);
};

export const addToCart = async (
  userId: string,
  productId: string,
  quantity: number
) => {
  let cart = await Cart.findOne({ userId });

  const existingItem = cart?.items.find(
    (item) => item.productId.toString() === productId
  );
  const newQuantity = existingItem ? existingItem.quantity + quantity : quantity;

  await validateProductForCart(productId, newQuantity);

  if (!cart) {
    cart = await Cart.create({
      userId: new Types.ObjectId(userId),
      items: [{ productId: new Types.ObjectId(productId), quantity }],
    });
  } else if (existingItem) {
    existingItem.quantity = newQuantity;
    await cart.save();
  } else {
    cart.items.push({
      productId: new Types.ObjectId(productId),
      quantity,
    });
    await cart.save();
  }

  return getPopulatedCartByUserId(userId);
};

export const updateCartItem = async (
  userId: string,
  productId: string,
  quantity: number
) => {
  const cart = await Cart.findOne({ userId });
  if (!cart) {
    throw new AppError('Cart not found.', 404);
  }

  const existingItem = cart.items.find(
    (item) => item.productId.toString() === productId
  );
  if (!existingItem) {
    throw new AppError('Item not found in cart.', 404);
  }

  await validateProductForCart(productId, quantity);

  existingItem.quantity = quantity;
  await cart.save();

  return getPopulatedCartByUserId(userId);
};

export const removeCartItem = async (userId: string, productId: string) => {
  const cart = await Cart.findOne({ userId });
  if (!cart) {
    return formatPopulatedCart(null, userId);
  }

  cart.items = cart.items.filter(
    (item) => item.productId.toString() !== productId
  );
  await cart.save();

  return getPopulatedCartByUserId(userId);
};

export const clearCart = async (userId: string) => {
  const cart = await Cart.findOne({ userId });
  if (!cart) {
    return formatPopulatedCart(null, userId);
  }

  cart.items = [];
  await cart.save();

  return getPopulatedCartByUserId(userId);
};

export interface MergeCartItemInput {
  productId: string;
  quantity: number;
}

export interface MergeCartWarning {
  productId: string;
  reason: string;
}

export interface MergeCartResult {
  cart: ReturnType<typeof formatPopulatedCart>;
  warnings: MergeCartWarning[];
}

export const mergeCart = async (
  userId: string,
  items: MergeCartItemInput[],
  mergeId: string
): Promise<MergeCartResult> => {
  const userObjectId = new Types.ObjectId(userId);
  const session = await mongoose.startSession();
  let result: MergeCartResult | null = null;

  try {
    await session.withTransaction(async () => {
      const [idempotencyRecord] = await CartMergeIdempotency.create(
        [
          {
            userId: userObjectId,
            mergeId,
            status: 'processing',
          },
        ],
        { session }
      );

      // Deduplicate guest payload by productId
      const aggregated = new Map<string, number>();
      for (const item of items) {
        const prev = aggregated.get(item.productId) ?? 0;
        aggregated.set(item.productId, prev + item.quantity);
      }

      let cart = await Cart.findOne({ userId: userObjectId }).session(session);
      const warnings: MergeCartWarning[] = [];
      let hasChanges = false;

      for (const [productId, guestQuantity] of aggregated.entries()) {
        const existingItem = cart?.items.find(
          (item) => item.productId.toString() === productId
        );
        const combinedQuantity = existingItem
          ? existingItem.quantity + guestQuantity
          : guestQuantity;

        try {
          await validateProductForCart(productId, combinedQuantity);
        } catch (err) {
          const reason =
            err instanceof AppError
              ? err.message
              : 'Product cannot be added to cart.';
          warnings.push({ productId, reason });
          continue;
        }

        if (!cart) {
          cart = new Cart({
            userId: userObjectId,
            items: [
              {
                productId: new Types.ObjectId(productId),
                quantity: combinedQuantity,
              },
            ],
          });
          hasChanges = true;
        } else if (existingItem) {
          existingItem.quantity = combinedQuantity;
          hasChanges = true;
        } else {
          cart.items.push({
            productId: new Types.ObjectId(productId),
            quantity: combinedQuantity,
          });
          hasChanges = true;
        }
      }

      if (cart && hasChanges) {
        await cart.save({ session });
      }

      const populatedCart = await getPopulatedCartByUserId(userId, session);
      const plainResult: MergeCartResult = JSON.parse(
        JSON.stringify({ cart: populatedCart, warnings })
      );

      idempotencyRecord.status = 'completed';
      idempotencyRecord.result = plainResult as unknown as {
        cart: Record<string, unknown>;
        warnings: MergeCartWarning[];
      };
      await idempotencyRecord.save({ session });

      result = plainResult;
    });

    if (!result) {
      throw new AppError('Cart merge failed to produce a result.', 500);
    }

    return result;
  } catch (err) {
    if ((err as { code?: number })?.code === 11000) {
      const existing = await CartMergeIdempotency.findOne({
        userId: userObjectId,
        mergeId,
      }).lean();

      if (existing?.status === 'completed' && existing.result) {
        return existing.result as unknown as MergeCartResult;
      }

      throw new AppError(
        'Cart merge is already in progress. Please retry shortly.',
        409
      );
    }
    throw err;
  } finally {
    await session.endSession();
  }
};
