import React, { useState, useRef, useEffect, useMemo } from 'react';
import { X, Upload, Trash2, Loader2, AlertCircle } from 'lucide-react';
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

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProduct: (product: Product) => void;
  onUpdateProduct?: (product: Product) => void;
  existingProducts: Product[];
  editingProduct?: Product | null;
}

interface FormErrors {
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

type CategoryOption = Exclude<ProductCategory, 'All Jewellery'>;

interface SpecFieldConfig {
  key: string;
  label: string;
  placeholder: string;
  type?: 'text' | 'select' | 'textarea' | 'number';
  options?: string[];
}

const DEFAULT_SPEC_FIELDS: SpecFieldConfig[] = [
  { key: 'materialPurity', label: 'Material/Purity', placeholder: 'e.g., 22K Yellow Gold / 925 Silver' },
  { key: 'weight', label: 'Weight', placeholder: 'e.g., 15.0 grams' },
  { key: 'dimensions', label: 'Dimensions', placeholder: 'e.g., Standard' },
];

const MALAS_SPEC_FIELDS: SpecFieldConfig[] = [
  {
    key: 'beadType',
    label: 'Bead Type',
    placeholder: 'Select bead type',
    type: 'select',
    options: ['Spadika', 'Karungali', 'Rudraksha', 'Sandalwood', 'Other'],
  },
  {
    key: 'metalType',
    label: 'Metal Type',
    placeholder: 'Select metal type',
    type: 'select',
    options: ['None', 'Gold', 'Silver', 'Gold + Silver', 'Other'],
  },
  {
    key: 'goldPurity',
    label: 'Gold Purity',
    placeholder: 'Select gold purity',
    type: 'select',
    options: ['9K (375)', '14K (585)', '18K (750)', '20K (833)', '22K (916)', '23K (958)', '24K (995)'],
  },
  {
    key: 'goldWeight',
    label: 'Gold Weight (grams)',
    placeholder: 'e.g., 5.2',
    type: 'number',
  },
  {
    key: 'silverPurity',
    label: 'Silver Purity',
    placeholder: 'Select silver purity',
    type: 'select',
    options: ['800', '835', '900', '925', '958', '970', '990', '999'],
  },
  {
    key: 'silverWeight',
    label: 'Silver Weight (grams)',
    placeholder: 'e.g., 12.5',
    type: 'number',
  },
  { key: 'beadSize', label: 'Bead Size', placeholder: 'e.g., 8mm' },
  { key: 'beadCount', label: 'Bead Count', placeholder: 'e.g., 108 beads' },
  { key: 'malaLength', label: 'Mala Length', placeholder: 'e.g., 42 inches' },
  { key: 'weight', label: 'Total Weight (grams)', placeholder: 'e.g., 35.0', type: 'number' },
  { key: 'pendantDetails', label: 'Pendant Details', placeholder: 'e.g., Gold-plated Om pendant' },
  {
    key: 'additionalDetails',
    label: 'Additional Details',
    placeholder: 'Any additional details about the mala...',
    type: 'textarea',
  },
];

const CATEGORY_SPEC_FIELDS: Record<string, SpecFieldConfig[]> = {
  malas: MALAS_SPEC_FIELDS,
  malai: MALAS_SPEC_FIELDS,
  rings: [
    { key: 'goldPurity', label: 'Gold Purity', placeholder: 'e.g., 22K (916 BIS)' },
    { key: 'weight', label: 'Weight', placeholder: 'e.g., 8.2 grams' },
    { key: 'ringSize', label: 'Ring Size', placeholder: 'e.g., Size 14' },
  ],
  chains: [
    { key: 'goldPurity', label: 'Gold Purity', placeholder: 'e.g., 22K (916 BIS)' },
    { key: 'weight', label: 'Weight', placeholder: 'e.g., 16.5 grams' },
    { key: 'chainLength', label: 'Chain Length', placeholder: 'e.g., 22 inches' },
  ],
  bangles: [
    { key: 'materialPurity', label: 'Material/Purity', placeholder: 'e.g., 22K Yellow Gold' },
    { key: 'weight', label: 'Weight', placeholder: 'e.g., 24.2 grams' },
    { key: 'bangleSize', label: 'Bangle Size', placeholder: 'e.g., 2.6' },
  ],
  earrings: [
    { key: 'silverPurity', label: 'Purity', placeholder: 'e.g., 925 Sterling Silver' },
    { key: 'weight', label: 'Weight', placeholder: 'e.g., 28.4 grams' },
    { key: 'dimensions', label: 'Dimensions', placeholder: 'e.g., 6.5 cm drop' },
  ],
  necklaces: DEFAULT_SPEC_FIELDS,
  bracelets: DEFAULT_SPEC_FIELDS,
};

const MATERIALS: ProductMaterial[] = ['Gold', 'Silver', 'Spadika'];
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
    const nextSpecValues: Record<string, string> = {};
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
    setSpecValues(nextSpecValues);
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

  const isSpecFieldVisible = (fieldKey: string): boolean => {
    if (!isMalaiCategory) return true;
    const metalType = specValues.metalType ?? '';
    if (fieldKey === 'goldPurity' || fieldKey === 'goldWeight') {
      return metalType === 'Gold' || metalType === 'Gold + Silver';
    }
    if (fieldKey === 'silverPurity' || fieldKey === 'silverWeight') {
      return metalType === 'Silver' || metalType === 'Gold + Silver';
    }
    return true;
  };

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

    const isEditing = Boolean(editingProduct);
    const trimmedMrp = mrp.trim();
    const shouldValidateMrp =
      !isEditing || trimmedMrp !== '';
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

    if (imagePreviews.length === 0) {
      nextErrors.image = 'At least one product image is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    const cleanedSpecs: Record<string, string> = {};
    if (editingProduct?.specifications) {
      const handledLabels = new Set(currentSpecFields.map((f) => f.label));
      if (currentSpecFields.some((f) => f.key === 'malaLength')) {
        handledLabels.add('Length');
      }
      if (currentSpecFields.some((f) => f.key === 'metalType')) {
        handledLabels.add('Metal Component');
      }
      if (currentSpecFields.some((f) => f.key === 'weight')) {
        handledLabels.add('Weight');
      }
      for (const [k, v] of Object.entries(editingProduct.specifications)) {
        if (!handledLabels.has(k) && v && v.trim()) {
          cleanedSpecs[k] = v.trim();
        }
      }
    }
    for (const field of currentSpecFields) {
      if (!isSpecFieldVisible(field.key)) continue;
      const val = (specValues[field.key] ?? '').trim();
      if (val) {
        cleanedSpecs[field.label] = val;
      }
    }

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

              {currentSpecFields
                .filter((field) => isSpecFieldVisible(field.key))
                .map((field) => (
                <div
                  key={field.key}
                  className={field.type === 'textarea' ? 'sm:col-span-2' : undefined}
                >
                  <label className="block text-xs font-medium text-text-main mb-1.5">
                    {field.label}{' '}
                    <span className="text-text-secondary">(optional)</span>
                  </label>
                  {field.type === 'select' ? (
                    <select
                      value={specValues[field.key] ?? ''}
                      onChange={(e) => handleSpecChange(field.key, e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main focus:outline-none focus:border-primary transition-colors"
                    >
                      <option value="">{field.placeholder}</option>
                      {specValues[field.key] &&
                        !field.options?.includes(specValues[field.key]) && (
                          <option value={specValues[field.key]}>
                            {specValues[field.key]} (Legacy)
                          </option>
                        )}
                      {field.options?.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      rows={3}
                      value={specValues[field.key] ?? ''}
                      onChange={(e) => handleSpecChange(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors resize-y"
                    />
                  ) : field.type === 'number' ? (
                    <>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={specValues[field.key] ?? ''}
                        onChange={(e) => handleSpecChange(field.key, e.target.value)}
                        placeholder={field.placeholder}
                        className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors"
                      />
                      {errors.specs?.[field.key] && (
                        <p className="text-[11px] text-red-500 mt-1">
                          {errors.specs[field.key]}
                        </p>
                      )}
                    </>
                  ) : (
                    <input
                      type="text"
                      value={specValues[field.key] ?? ''}
                      onChange={(e) => handleSpecChange(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors"
                    />
                  )}
                </div>
              ))}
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
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <h3 className="text-xs uppercase tracking-wider font-semibold text-text-secondary">
                Images <span className="text-red-500">*</span>
              </h3>
              <span className="text-[11px] text-text-secondary">
                {imagePreviews.length} / {MAX_PRODUCT_IMAGES} uploaded
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              disabled={imagePreviews.length >= MAX_PRODUCT_IMAGES}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={imagePreviews.length >= MAX_PRODUCT_IMAGES}
              className="w-full py-5 px-4 rounded-md border border-dashed border-border bg-bg/50 hover:border-primary/60 flex flex-col items-center justify-center gap-2 text-text-secondary hover:text-text-main transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Upload className="w-5 h-5" />
              <span className="text-xs font-medium">
                {imagePreviews.length >= MAX_PRODUCT_IMAGES
                  ? `Maximum of ${MAX_PRODUCT_IMAGES} images reached`
                  : 'Click to upload product images (1–5)'}
              </span>
              <span className="text-[11px] text-text-secondary/70">
                PNG, JPG, WebP, or AVIF &middot; First image is Primary
              </span>
            </button>

            {imagePreviews.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {imagePreviews.map((previewUrl, index) => (
                  <div
                    key={`${previewUrl}-${index}`}
                    className="relative rounded-md border border-border overflow-hidden bg-bg aspect-square"
                  >
                    <img
                      src={previewUrl}
                      alt={
                        index === 0
                          ? 'Primary product image'
                          : `Product image ${index + 1}`
                      }
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/70 text-white text-[10px] font-medium">
                      {index === 0 ? 'Primary' : `Image ${index + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      aria-label={`Remove ${index === 0 ? 'Primary' : `Image ${index + 1}`}`}
                      className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/60 text-white hover:bg-red-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {errors.image && (
              <p className="text-[11px] text-red-500 mt-1">{errors.image}</p>
            )}
          </div>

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
