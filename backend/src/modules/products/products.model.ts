import mongoose, { Schema, SchemaDefinition } from 'mongoose';
import { IProductDocument, IProductImage } from './products.types.js';

const productImageSchema = new Schema<IProductImage>(
  {
    url: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    publicId: {
      type: String,
      required: [true, 'Image publicId is required'],
      trim: true,
    },
  },
  { _id: false }
);

const productSchema = new Schema<IProductDocument>(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [2, 'Product name must be at least 2 characters'],
      maxlength: [150, 'Product name cannot exceed 150 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      trim: true,
      lowercase: true,
      unique: true,
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Slug must contain only lowercase letters, numbers, and hyphens',
      ],
    },
    sku: {
      type: String,
      required: [true, 'Product SKU is required'],
      trim: true,
      uppercase: true,
      unique: true,
      maxlength: [60, 'SKU cannot exceed 60 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
      default: '',
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    material: {
      type: String,
      enum: ['Gold', 'Silver', 'Spadika'],
      required: [true, 'Material is required'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0.01, 'Price must be greater than zero'],
    },
    mrp: {
      type: Number,
      min: [0.01, 'MRP must be greater than zero'],
    },
    images: {
      type: [productImageSchema],
      required: [true, 'At least one product image is required'],
      validate: {
        validator: (imgs: IProductImage[]) => Array.isArray(imgs) && imgs.length >= 1 && imgs.length <= 5,
        message: 'A product must have between 1 and 5 images',
      },
    },
    fulfilmentType: {
      type: String,
      enum: ['Ready to Ship', 'Made to Order'],
      required: [true, 'Fulfilment type is required'],
    },
    stockQuantity: {
      type: Number,
      default: null,
      min: [0, 'Stock quantity cannot be negative'],
    },
    productionTime: {
      type: Number,
      default: null,
      min: [1, 'Production time must be at least 1 day'],
    },
    customisationAvailable: {
      type: Boolean,
      default: false,
    },
    customisationDetails: {
      type: String,
      trim: true,
      maxlength: [1000, 'Customisation details cannot exceed 1000 characters'],
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'draft'],
      default: 'draft',
    },
    isNew: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    specifications: {
      type: Map,
      of: String,
      default: {},
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  } as SchemaDefinition<IProductDocument>,
  {
    timestamps: true,
    suppressReservedKeysWarning: true,
  }
);

productSchema.pre('validate', function (next) {
  if (this.mrp !== undefined && this.mrp < this.price) {
    this.invalidate('mrp', 'MRP cannot be lower than price');
  }

  if (this.fulfilmentType === 'Ready to Ship') {
    if (this.stockQuantity === null || this.stockQuantity === undefined || this.stockQuantity < 0) {
      this.invalidate('stockQuantity', 'Stock quantity is required and must be >= 0 for Ready to Ship products');
    }
    if (this.productionTime !== null && this.productionTime !== undefined) {
      this.invalidate('productionTime', 'Production time must be null for Ready to Ship products');
    }
  } else if (this.fulfilmentType === 'Made to Order') {
    if (this.productionTime === null || this.productionTime === undefined || this.productionTime <= 0) {
      this.invalidate('productionTime', 'Production time is required and must be > 0 for Made to Order products');
    }
    if (this.stockQuantity !== null && this.stockQuantity !== undefined) {
      this.invalidate('stockQuantity', 'Stock quantity must be null for Made to Order products');
    }
  }

  next();
});

productSchema.index({ status: 1, categoryId: 1 });
productSchema.index({ status: 1, isFeatured: 1 });
productSchema.index({ status: 1, fulfilmentType: 1 });

export const Product = mongoose.model<IProductDocument>('Product', productSchema);
