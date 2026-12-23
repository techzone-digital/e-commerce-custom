import { SpecFieldConfig } from '../config/productSpecConfig';
import { FulfilmentType } from '../types/product.types';

export interface FormErrors {
  name?: string;
  sku?: string;
  category?: string;
  material?: string;
  mrp?: string;
  price?: string;
  stockQuantity?: string;
  productionTime?: string;
  customisationDetails?: string;
  image?: string;
  secondaryImage?: string;
  specs?: Record<string, string>;
}

export interface ValidateProductFormParams {
  name: string;
  category: string;
  isMalaiCategory: boolean;
  material: string;
  isEditing: boolean;
  mrp: string;
  price: string;
  currentSpecFields: SpecFieldConfig[];
  isSpecFieldVisible: (fieldKey: string) => boolean;
  specValues: Record<string, string>;
  fulfilmentType: FulfilmentType;
  stockQuantity: string;
  productionTime: string;
  customisationAvailable: boolean;
  customisationDetails: string;
  imagePreviewsCount: number;
}

export function validateProductForm({
  name,
  category,
  isMalaiCategory,
  material,
  isEditing,
  mrp,
  price,
  currentSpecFields,
  isSpecFieldVisible,
  specValues,
  fulfilmentType,
  stockQuantity,
  productionTime,
  customisationAvailable,
  customisationDetails,
  imagePreviewsCount,
}: ValidateProductFormParams): FormErrors {
  const nextErrors: FormErrors = {};

  if (!name.trim()) {
    nextErrors.name = 'Product name is required.';
  }

  if (!category) {
    nextErrors.category = 'Category is required.';
  }

  if (!isMalaiCategory && !material) {
    nextErrors.material = 'Material is required.';
  }

  const trimmedMrp = mrp.trim();
  const shouldValidateMrp = !isEditing || trimmedMrp !== '';
  const parsedMrp = Number(trimmedMrp);
  const isMrpValid =
    Boolean(trimmedMrp) && !Number.isNaN(parsedMrp) && parsedMrp > 0;

  if (shouldValidateMrp && !isMrpValid) {
    nextErrors.mrp = 'MRP must be a valid positive number.';
  }

  const parsedPrice = Number(price);
  const isPriceValid =
    Boolean(price.trim()) && !Number.isNaN(parsedPrice) && parsedPrice > 0;
  if (!isPriceValid) {
    nextErrors.price = 'Selling Price must be a valid positive number.';
  }

  if (shouldValidateMrp && isMrpValid && isPriceValid && parsedMrp < parsedPrice) {
    nextErrors.mrp = 'MRP must be greater than or equal to Selling Price.';
  }

  const specErrors: Record<string, string> = {};
  for (const field of currentSpecFields) {
    if (field.type !== 'number' || !isSpecFieldVisible(field.key)) continue;
    const trimmed = (specValues[field.key] ?? '').trim();
    if (!trimmed) continue;
    const parsed = Number(trimmed);
    if (Number.isNaN(parsed) || !Number.isFinite(parsed) || parsed < 0) {
      specErrors[field.key] = `${field.label} must be a non-negative number.`;
    }
  }
  if (Object.keys(specErrors).length > 0) {
    nextErrors.specs = specErrors;
  }

  if (fulfilmentType === 'Ready to Ship') {
    const trimmedStock = stockQuantity.trim();
    const parsedStock = Number(trimmedStock);
    if (
      !trimmedStock ||
      Number.isNaN(parsedStock) ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      nextErrors.stockQuantity =
        'Stock quantity must be a non-negative whole number.';
    }
  } else {
    const trimmedProdTime = productionTime.trim();
    const parsedProdTime = Number(trimmedProdTime);
    if (
      !trimmedProdTime ||
      Number.isNaN(parsedProdTime) ||
      !Number.isInteger(parsedProdTime) ||
      parsedProdTime <= 0
    ) {
      nextErrors.productionTime =
        'Production time must be a positive whole number of days.';
    }
  }

  if (customisationAvailable && !customisationDetails.trim()) {
    nextErrors.customisationDetails =
      'Customisation details are required when customisation is available.';
  }

  if (imagePreviewsCount === 0) {
    nextErrors.image = 'At least one product image is required.';
  }

  return nextErrors;
}

