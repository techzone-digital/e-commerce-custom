import mongoose, { Document, Schema, Types } from 'mongoose';

export type CartMergeIdempotencyStatus = 'processing' | 'completed';

export interface ICartMergeWarning {
  productId: string;
  reason: string;
}

export interface ICartMergeResult {
  cart: Record<string, unknown>;
  warnings: ICartMergeWarning[];
}

export interface ICartMergeIdempotency {
  userId: Types.ObjectId;
  mergeId: string;
  status: CartMergeIdempotencyStatus;
  result?: ICartMergeResult;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICartMergeIdempotencyDocument
  extends ICartMergeIdempotency,
    Document {
  _id: Types.ObjectId;
}

const cartMergeIdempotencySchema = new Schema<ICartMergeIdempotencyDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    mergeId: {
      type: String,
      required: [true, 'Merge ID is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['processing', 'completed'],
      required: [true, 'Status is required'],
      default: 'processing',
    },
    result: {
      type: Schema.Types.Mixed,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

cartMergeIdempotencySchema.index({ userId: 1, mergeId: 1 }, { unique: true });

export const CartMergeIdempotency =
  mongoose.model<ICartMergeIdempotencyDocument>(
    'CartMergeIdempotency',
    cartMergeIdempotencySchema
  );

