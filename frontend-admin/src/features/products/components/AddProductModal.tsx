import React, { useState, useRef, useEffect, useMemo } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import {
  BackendProductStatus,
  FulfilmentType,
  Product,
  ProductCategory,
  ProductImage,
  ProductMaterial,
  ProductStatus,
} from '../types/product.types';
import { productService } from '../services/product.service';
import { categoryService } from '../../categories/services/category.service';
import { Category } from '../../categories/types/category.types';
import {
  CATEGORY_SPEC_FIELDS,
  DEFAULT_SPEC_FIELDS,
  MATERIALS,
} from '../config/productSpecConfig';
import {
  buildCleanedSpecifications,
  hydrateSpecValues,
  isSpecFieldVisible as checkSpecFieldVisible,
} from '../utils/productSpecHelpers';
import {
  FormErrors,
  validateProductForm,
} from '../utils/productFormValidation';
import { ProductSpecsSection } from './ProductSpecsSection';
import { ProductImagesSection } from './ProductImagesSection';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProduct: (product: Product) => void;
  onUpdateProduct?: (product: Product) => void;
  existingProducts: Product[];
  editingProduct?: Product | null;
}

type CategoryOption = Exclude<ProductCategory, 'All Jewellery'>;

const MAX_PRODUCT_IMAGES = 5;

export const AddProductModal: React.FC<AddProductModalProps> = ({
  isOpen,
  onClose,
  onAddProduct,
  onUpdateProduct,
  existingProducts: _existingProducts,
  editingProduct = null,
}) => {
  const [categoryOptions, setCategoryOptions] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState<string>('');
  const [material, setMaterial] = useState<ProductMaterial>('Gold');
  const [mrp, setMrp] = useState('');
  const [price, setPrice] = useState('');
  const [specValues, setSpecValues] = useState<Record<string, string>>({});
  const [fulfilmentType, setFulfilmentType] =
    useState<FulfilmentType>('Ready to Ship');
  const [stockQuantity, setStockQuantity] = useState('');
  const [productionTime, setProductionTime] = useState('');
  const [customisationAvailable, setCustomisationAvailable] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [customisationDetails, setCustomisationDetails] = useState('');
  const [status, setStatus] = useState<ProductStatus>('Draft');
  const [existingImages, setExistingImages] = useState<ProductImage[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imagePreviewsRef = useRef<string[]>([]);
  imagePreviewsRef.current = imagePreviews;

  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;
    setCategoriesLoading(true);
    setCategoriesError(null);
    categoryService
      .getAllCategories()
      .then((res) => {
        if (!isMounted) return;
        if (res.success && res.data?.categories) {
          const availableCats = res.data.categories.filter(
            (cat) =>
              cat.status === 'active' ||
              (Boolean(editingProduct) && cat.id === editingProduct?.categoryId)
          );
          setCategoryOptions(availableCats);
          if (!editingProduct && availableCats.length > 0) {
            setCategory((prev) => prev || availableCats[0].id);
          }
        } else {
          setCategoriesError(res.message || 'Failed to load categories.');
        }
      })
      .catch((err: unknown) => {
        if (!isMounted) return;
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message || 'Failed to load categories.';
        setCategoriesError(msg);
      })
      .finally(() => {
        if (isMounted) setCategoriesLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, editingProduct]);

  useEffect(() => {
    return () => {
      imagePreviewsRef.current.forEach((url) => {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !editingProduct?.specifications || categoryOptions.length === 0) {
      return;
    }
    const matchedCategory = categoryOptions.find(
      (c) => c.id === editingProduct.categoryId
    );
    const specKey = matchedCategory?.slug ?? editingProduct.categoryId;
    const fields = CATEGORY_SPEC_FIELDS[specKey] ?? DEFAULT_SPEC_FIELDS;
    setSpecValues(
      hydrateSpecValues(
        fields,
        editingProduct.specifications,
        editingProduct.material
      )
    );
  }, [isOpen, editingProduct, categoryOptions]);

  useEffect(() => {
    if (isOpen) {
      if (editingProduct) {
        setName(editingProduct.name);
        setSku(editingProduct.sku);
        setCategory(editingProduct.categoryId);
        setMaterial(editingProduct.material);
        setMrp(editingProduct.mrp !== undefined ? String(editingProduct.mrp) : '');
        setPrice(String(editingProduct.price));

        const nextSpecValues: Record<string, string> = {};
        if (editingProduct.specifications) {
          const matchedCategory = categoryOptions.find(
            (c) => c.id === editingProduct.categoryId
          );
          const specKey = matchedCategory?.slug ?? editingProduct.categoryId;
          const fields = CATEGORY_SPEC_FIELDS[specKey] ?? DEFAULT_SPEC_FIELDS;
          for (const field of fields) {
            const val =
              editingProduct.specifications[field.label] ??
              (field.key === 'malaLength'
                ? editingProduct.specifications['Length']
                : field.key === 'metalType'
                ? editingProduct.specifications['Metal Component']
                : field.key === 'weight'
                ? editingProduct.specifications['Weight']
                : undefined);
            if (val) {
              nextSpecValues[field.key] = val;
            }
          }
        }
        setSpecValues(nextSpecValues);

        setFulfilmentType(editingProduct.fulfilmentType);
        setStockQuantity(
          editingProduct.stockQuantity !== null
            ? String(editingProduct.stockQuantity)
            : ''
        );
        setProductionTime(
          editingProduct.productionTime !== null
            ? String(editingProduct.productionTime)
            : ''
        );
        setCustomisationAvailable(editingProduct.customisationAvailable);
        setIsNew(Boolean(editingProduct.isNew));
        setIsFeatured(Boolean(editingProduct.isFeatured));
        setCustomisationDetails(editingProduct.customisationDetails ?? '');
        setStatus(editingProduct.status);
        const initialExistingImages = editingProduct.images ?? [];
        setExistingImages(initialExistingImages);
        setImageFiles([]);
        setImagePreviews(
          initialExistingImages.length > 0
            ? initialExistingImages.map((img) => img.url)
            : [
                editingProduct.image,
                ...(editingProduct.secondaryImage
                  ? [editingProduct.secondaryImage]
                  : []),
              ].filter(Boolean)
        );
        setDescription(editingProduct.description ?? '');
      } else {
        imagePreviewsRef.current.forEach((url) => {
          if (url.startsWith('blob:')) {
            URL.revokeObjectURL(url);
          }
        });
        setName('');
        setSku('');
        setCategory(categoryOptions[0]?.id ?? '');
        setMaterial('Gold');
        setMrp('');
        setPrice('');
        setSpecValues({});
        setFulfilmentType('Ready to Ship');
        setStockQuantity('');
        setProductionTime('');
        setCustomisationAvailable(false);
        setIsNew(false);
        setIsFeatured(false);
        setCustomisationDetails('');
        setStatus('Draft');
        setExistingImages([]);
        setImageFiles([]);
        setImagePreviews([]);
        setDescription('');
      }
      setErrors({});
      setSubmitError(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } else {
      imagePreviewsRef.current.forEach((url) => {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
      if (imagePreviewsRef.current.length > 0) {
        setExistingImages([]);
        setImageFiles([]);
        setImagePreviews([]);
      }
    }
  }, [isOpen, editingProduct]);

  const selectedCategoryObj = useMemo(
    () => categoryOptions.find((c) => c.id === category),
    [categoryOptions, category]
  );

  const isMalaiCategory =
    selectedCategoryObj?.slug === 'malai' || selectedCategoryObj?.slug === 'malas';

  const currentSpecFields =
    (selectedCategoryObj?.slug &&
      CATEGORY_SPEC_FIELDS[selectedCategoryObj.slug]) ||
    DEFAULT_SPEC_FIELDS;

  const isSpecFieldVisible = (fieldKey: string): boolean =>
    checkSpecFieldVisible(
      fieldKey,
      isMalaiCategory,
      material,
      specValues.metalType ?? ''
    );

  if (!isOpen) return null;

  const handleCategoryChange = (nextCategory: CategoryOption) => {
    setCategory(nextCategory);
    setSpecValues({});
    if (errors.category) {
      setErrors((prev) => ({ ...prev, category: undefined }));
    }
  };

  const handleSpecChange = (key: string, value: string) => {
    setSpecValues((prev) => ({ ...prev, [key]: value }));
    if (errors.specs?.[key]) {
      setErrors((prev) => {
        if (!prev.specs) return prev;
        const nextSpecs = { ...prev.specs };
        delete nextSpecs[key];
        return {
          ...prev,
          specs: Object.keys(nextSpecs).length > 0 ? nextSpecs : undefined,
        };
      });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files ?? []);
    if (selectedFiles.length === 0) return;

    const validImageFiles = selectedFiles.filter((file) =>
      file.type.startsWith('image/')
    );
    if (validImageFiles.length !== selectedFiles.length) {
      setErrors((prev) => ({
        ...prev,
        image: 'Only valid image files are allowed.',
      }));
    } else {
      setErrors((prev) => ({ ...prev, image: undefined }));
    }

    if (validImageFiles.length === 0) {
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const remainingSlots = MAX_PRODUCT_IMAGES - imagePreviews.length;
    if (remainingSlots <= 0) {
      setErrors((prev) => ({
        ...prev,
        image: `Maximum of ${MAX_PRODUCT_IMAGES} images allowed.`,
      }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    let filesToAdd = validImageFiles;
    if (validImageFiles.length > remainingSlots) {
      filesToAdd = validImageFiles.slice(0, remainingSlots);
      setErrors((prev) => ({
        ...prev,
        image: `You can upload a maximum of ${MAX_PRODUCT_IMAGES} images. Only the first ${remainingSlots} ${remainingSlots === 1 ? 'image was' : 'images were'} added.`,
      }));
    }

    const newUrls = filesToAdd.map((file) => URL.createObjectURL(file));
    setImageFiles((prev) => [...prev, ...filesToAdd]);
    setImagePreviews((prev) => [...prev, ...newUrls]);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveImage = (index: number) => {
    const urlToRevoke = imagePreviews[index];
    if (urlToRevoke && urlToRevoke.startsWith('blob:')) {
      URL.revokeObjectURL(urlToRevoke);
    }
    if (index < existingImages.length) {
      setExistingImages((prev) => prev.filter((_, i) => i !== index));
    } else {
      const fileIndex = index - existingImages.length;
      setImageFiles((prev) => prev.filter((_, i) => i !== fileIndex));
    }
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    if (errors.image) {
      setErrors((prev) => ({ ...prev, image: undefined }));
    }
  };

  const handleFulfilmentTypeChange = (nextFulfilmentType: FulfilmentType) => {
    setFulfilmentType(nextFulfilmentType);
    if (nextFulfilmentType === 'Made to Order') {
      setStockQuantity('');
      setErrors((prev) => ({ ...prev, stockQuantity: undefined }));
    } else {
      setProductionTime('');
      setErrors((prev) => ({ ...prev, productionTime: undefined }));
    }
  };

  const handleCustomisationAvailableChange = (nextValue: boolean) => {
    setCustomisationAvailable(nextValue);
    if (!nextValue) {
      setCustomisationDetails('');
      setErrors((prev) => ({ ...prev, customisationDetails: undefined }));
    }
  };

  const validate = (): boolean => {
    const nextErrors = validateProductForm({
      name,
      category,
      isMalaiCategory,
      material,
      isEditing: Boolean(editingProduct),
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
      imagePreviewsCount: imagePreviews.length,
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    const cleanedSpecs = buildCleanedSpecifications({
      currentSpecFields,
      specValues,
      isMalaiCategory,
      material,
      existingSpecifications: editingProduct?.specifications,
    });

    if (editingProduct && onUpdateProduct) {
      if (existingImages.length + imageFiles.length === 0) {
        setErrors((prev) => ({
          ...prev,
          image: 'At least one product image is required.',
        }));
        return;
      }

      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('categoryId', category);
      if (!isMalaiCategory && material) {
        formData.append('material', material);
      }
      formData.append('price', String(Number(price)));
      if (mrp.trim()) {
        formData.append('mrp', String(Number(mrp.trim())));
      } else if (editingProduct?.mrp !== undefined) {
        formData.append('mrp', '');
      }
      if (description.trim()) {
        formData.append('description', description.trim());
      }
      formData.append('fulfilmentType', fulfilmentType);
      if (fulfilmentType === 'Ready to Ship') {
        formData.append('stockQuantity', String(Number(stockQuantity.trim())));
      } else {
        formData.append('productionTime', String(Number(productionTime.trim())));
      }
      formData.append('customisationAvailable', String(customisationAvailable));
      formData.append('isNew', String(isNew));
      formData.append('isFeatured', String(isFeatured));
      if (customisationAvailable && customisationDetails.trim()) {
        formData.append('customisationDetails', customisationDetails.trim());
      }
      formData.append(
        'status',
        status.toLowerCase() as BackendProductStatus
      );
      if (Object.keys(cleanedSpecs).length > 0) {
        formData.append('specifications', JSON.stringify(cleanedSpecs));
      }
      formData.append('existingImages', JSON.stringify(existingImages));
      imageFiles.forEach((file) => {
        formData.append('images', file);
      });

      setIsSubmitting(true);
      setSubmitError(null);
      try {
        const response = await productService.updateProduct(
          editingProduct.id,
          formData
        );
        if (response.success && response.data?.product) {
          const updated = response.data.product;
          const updatedUiProduct: Product = {
            id: updated.id,
            sku: updated.sku,
            name: updated.name,
            categoryId: updated.categoryId,
            categoryName: selectedCategoryObj?.name ?? updated.categoryId,
            material: updated.material,
            price: updated.price,
            mrp: updated.mrp,
            image: updated.images[0]?.url ?? '',
            secondaryImage: updated.images[1]?.url,
            images: updated.images,
            fulfilmentType: updated.fulfilmentType,
            stockQuantity: updated.stockQuantity,
            productionTime: updated.productionTime,
            customisationAvailable: updated.customisationAvailable,
            customisationDetails: updated.customisationDetails,
            status:
              updated.status === 'active'
                ? 'Active'
                : updated.status === 'inactive'
                  ? 'Inactive'
                  : 'Draft',
            isNew: updated.isNew,
            isFeatured: updated.isFeatured,
            description: updated.description,
            specifications: updated.specifications,
            createdAt: updated.createdAt ?? editingProduct.createdAt,
          };
          onUpdateProduct(updatedUiProduct);
          onClose();
        } else {
          setSubmitError(response.message || 'Failed to update product.');
        }
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message ||
          (err instanceof Error ? err.message : 'Failed to update product.');
        setSubmitError(msg);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (imageFiles.length === 0) {
      setErrors((prev) => ({
        ...prev,
        image: 'At least one product image is required.',
      }));
      return;
    }

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('categoryId', category);
    if (!isMalaiCategory && material) {
      formData.append('material', material);
    }
    formData.append('price', String(Number(price)));
    if (mrp.trim()) {
      formData.append('mrp', String(Number(mrp.trim())));
    }
    if (description.trim()) {
      formData.append('description', description.trim());
    }
    formData.append('fulfilmentType', fulfilmentType);
    if (fulfilmentType === 'Ready to Ship') {
      formData.append('stockQuantity', String(Number(stockQuantity.trim())));
    } else {
      formData.append('productionTime', String(Number(productionTime.trim())));
    }
    formData.append('customisationAvailable', String(customisationAvailable));
    if (customisationAvailable && customisationDetails.trim()) {
      formData.append('customisationDetails', customisationDetails.trim());
    }
    formData.append(
      'status',
      status.toLowerCase() as BackendProductStatus
    );
    if (Object.keys(cleanedSpecs).length > 0) {
      formData.append('specifications', JSON.stringify(cleanedSpecs));
    }
    imageFiles.forEach((file) => {
      formData.append('images', file);
    });

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const response = await productService.createProduct(formData);
      if (response.success && response.data?.product) {
        const created = response.data.product;
        const createdUiProduct: Product = {
          id: created.id,
          sku: created.sku,
          name: created.name,
          categoryId: created.categoryId,
          categoryName: selectedCategoryObj?.name ?? created.categoryId,
          material: created.material,
          price: created.price,
          mrp: created.mrp,
          image: created.images[0]?.url ?? '',
          secondaryImage: created.images[1]?.url,
          fulfilmentType: created.fulfilmentType,
          stockQuantity: created.stockQuantity,
          productionTime: created.productionTime,
          customisationAvailable: created.customisationAvailable,
          customisationDetails: created.customisationDetails,
          status:
            created.status === 'active'
              ? 'Active'
              : created.status === 'inactive'
                ? 'Inactive'
                : 'Draft',
          isNew: created.isNew,
          isFeatured: created.isFeatured,
          description: created.description,
          specifications: created.specifications,
          createdAt: created.createdAt,
        };
        onAddProduct(createdUiProduct);
        onClose();
      } else {
        setSubmitError(response.message || 'Failed to create product.');
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        (err instanceof Error ? err.message : 'Failed to create product.');
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-product-modal-title"
    >
      <div className="bg-surface border border-border rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between flex-shrink-0">
          <div>
            <h2
              id="add-product-modal-title"
              className="font-serif text-xl text-text-main font-normal"
            >
              {editingProduct ? 'Edit Product' : 'Add Product'}
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              Create a new jewellery product in your catalog.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-md text-text-secondary hover:text-text-main hover:bg-bg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 space-y-6"
          noValidate
        >
          {/* 1. Basic Information */}
          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-wider font-semibold text-text-secondary border-b border-border pb-2">
              Basic Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-text-main mb-1.5">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) {
                      setErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  placeholder="e.g., Antique Temple Lakshmi Gold Ring"
                  className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors"
                />
                {errors.name && (
                  <p className="text-[11px] text-red-500 mt-1">{errors.name}</p>
                )}
              </div>

              {editingProduct && (
                <div>
                  <label className="block text-xs font-medium text-text-main mb-1.5">
                    SKU
                  </label>
                  <input
                    type="text"
                    value={sku}
                    readOnly
                    disabled
                    className="w-full px-3 py-2 text-xs font-mono bg-bg border border-border rounded-md text-text-secondary opacity-75 cursor-not-allowed"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-text-main mb-1.5">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    handleCategoryChange(e.target.value as CategoryOption)
                  }
                  disabled={categoriesLoading || categoryOptions.length === 0}
                  className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main focus:outline-none focus:border-primary transition-colors disabled:opacity-60"
                >
                  {categoriesLoading ? (
                    <option value="">Loading categories...</option>
                  ) : categoryOptions.length === 0 ? (
                    <option value="">No active categories available</option>
                  ) : (
                    categoryOptions.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.status === 'inactive' ? `${cat.name} (Inactive)` : cat.name}
                      </option>
                    ))
                  )}
                </select>
                {categoriesError && (
                  <p className="text-[11px] text-red-500 mt-1">
                    {categoriesError}
                  </p>
                )}
                {errors.category && (
                  <p className="text-[11px] text-red-500 mt-1">
                    {errors.category}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 2. Pricing */}
          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-wider font-semibold text-text-secondary border-b border-border pb-2">
              Pricing
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-text-main mb-1.5">
                  MRP (INR) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={mrp}
                  onChange={(e) => {
                    setMrp(e.target.value);
                    if (errors.mrp) {
                      setErrors((prev) => ({ ...prev, mrp: undefined }));
                    }
                  }}
                  placeholder="e.g., 28000"
                  className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors"
                />
                {errors.mrp && (
                  <p className="text-[11px] text-red-500 mt-1">{errors.mrp}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-text-main mb-1.5">
                  Selling Price (INR) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    if (errors.price || errors.mrp) {
                      setErrors((prev) => ({
                        ...prev,
                        price: undefined,
                        mrp: undefined,
                      }));
                    }
                  }}
                  placeholder="e.g., 25000"
                  className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors"
                />
                {errors.price && (
                  <p className="text-[11px] text-red-500 mt-1">{errors.price}</p>
                )}
              </div>
            </div>
          </div>

          {/* 3. Product Specifications */}
          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-wider font-semibold text-text-secondary border-b border-border pb-2">
              Product Specifications
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {!isMalaiCategory && (
                <div>
                  <label className="block text-xs font-medium text-text-main mb-1.5">
                    Material <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={material}
                    onChange={(e) => {
                      setMaterial(e.target.value as ProductMaterial);
                      if (errors.material) {
                        setErrors((prev) => ({ ...prev, material: undefined }));
                      }
                    }}
                    className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main focus:outline-none focus:border-primary transition-colors"
                  >
                    {material && !MATERIALS.includes(material) && (
                      <option value={material}>{material} (Legacy)</option>
                    )}
                    {MATERIALS.map((mat) => (
                      <option key={mat} value={mat}>
                        {mat}
                      </option>
                    ))}
                  </select>
                  {errors.material && (
                    <p className="text-[11px] text-red-500 mt-1">
                      {errors.material}
                    </p>
                  )}
                </div>
              )}

              <ProductSpecsSection
                fields={currentSpecFields}
                specValues={specValues}
                specErrors={errors.specs}
                isSpecFieldVisible={isSpecFieldVisible}
                onSpecChange={handleSpecChange}
              />
            </div>
          </div>

          {/* 4. Fulfilment & Stock */}
          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-wider font-semibold text-text-secondary border-b border-border pb-2">
              Fulfilment & Stock
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-text-main mb-1.5">
                  Fulfilment Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={fulfilmentType}
                  onChange={(e) =>
                    handleFulfilmentTypeChange(
                      e.target.value as FulfilmentType
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main focus:outline-none focus:border-primary transition-colors"
                >
                  <option value="Ready to Ship">Ready to Ship</option>
                  <option value="Made to Order">Made to Order</option>
                </select>
              </div>

              {fulfilmentType === 'Ready to Ship' ? (
                <div>
                  <label className="block text-xs font-medium text-text-main mb-1.5">
                    Stock Quantity <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={stockQuantity}
                    onChange={(e) => {
                      setStockQuantity(e.target.value);
                      if (errors.stockQuantity) {
                        setErrors((prev) => ({
                          ...prev,
                          stockQuantity: undefined,
                        }));
                      }
                    }}
                    placeholder="e.g., 10"
                    className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors"
                  />
                  {errors.stockQuantity && (
                    <p className="text-[11px] text-red-500 mt-1">
                      {errors.stockQuantity}
                    </p>
                  )}
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-text-main mb-1.5">
                    Production Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={productionTime}
                    onChange={(e) => {
                      setProductionTime(e.target.value);
                      if (errors.productionTime) {
                        setErrors((prev) => ({
                          ...prev,
                          productionTime: undefined,
                        }));
                      }
                    }}
                    placeholder="e.g., 7–10 days"
                    className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors"
                  />
                  {errors.productionTime && (
                    <p className="text-[11px] text-red-500 mt-1">
                      {errors.productionTime}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-text-main mb-1.5">
                  Customisation Available <span className="text-red-500">*</span>
                </label>
                <select
                  value={customisationAvailable ? 'yes' : 'no'}
                  onChange={(e) =>
                    handleCustomisationAvailableChange(e.target.value === 'yes')
                  }
                  className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main focus:outline-none focus:border-primary transition-colors"
                >
                  <option value="no">No</option>
                  <option value="yes">Yes</option>
                </select>
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-text-main cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isNew}
                    onChange={(e) => setIsNew(e.target.checked)}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span>New Arrival</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-text-main cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Featured</span>
                </label>
              </div>

              {customisationAvailable && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-text-main mb-1.5">
                    Customisation Details <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={2}
                    value={customisationDetails}
                    onChange={(e) => {
                      setCustomisationDetails(e.target.value);
                      if (errors.customisationDetails) {
                        setErrors((prev) => ({
                          ...prev,
                          customisationDetails: undefined,
                        }));
                      }
                    }}
                    placeholder="Describe available customisation options (e.g., ring size, chain length, engraving)..."
                    className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors resize-none"
                  />
                  {errors.customisationDetails && (
                    <p className="text-[11px] text-red-500 mt-1">
                      {errors.customisationDetails}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 5. Images */}
          <ProductImagesSection
            imagePreviews={imagePreviews}
            maxImages={MAX_PRODUCT_IMAGES}
            fileInputRef={fileInputRef}
            error={errors.image}
            onImageUpload={handleImageUpload}
            onRemoveImage={handleRemoveImage}
          />

          {/* 6. Visibility & Description */}
          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-wider font-semibold text-text-secondary border-b border-border pb-2">
              Visibility
            </h3>

            <div>
              <label className="block text-xs font-medium text-text-main mb-1.5">
                Visibility Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProductStatus)}
                className="w-full sm:w-1/2 px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main focus:outline-none focus:border-primary transition-colors"
              >
                <option value="Draft">Draft</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-text-main mb-1.5">
                Description{' '}
                <span className="text-text-secondary">(optional)</span>
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the craftsmanship, design, or customisation options..."
                className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors resize-none"
              />
            </div>
          </div>

          {submitError && (
            <div className="flex items-start gap-2 p-3 rounded-md bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Modal Footer */}
          <div className="pt-4 border-t border-border flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-md border border-border text-xs font-medium text-text-secondary hover:text-text-main hover:bg-bg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || categoriesLoading || categoryOptions.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-surface text-xs font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>
                {isSubmitting
                  ? 'Saving...'
                  : editingProduct
                    ? 'Save Changes'
                    : 'Add Product'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProductModal;
