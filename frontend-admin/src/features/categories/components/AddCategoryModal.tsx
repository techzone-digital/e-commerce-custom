import React, { useState, useRef, useEffect } from 'react';
import { isAxiosError } from 'axios';
import { X, Upload, Trash2, Image as ImageIcon } from 'lucide-react';
import { Category, CategoryStatus } from '../types/category.types';
import { categoryService } from '../services/category.service';

interface AddCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCategory: (category: Category) => void;
  onUpdateCategory?: (category: Category) => void;
  nextDisplayOrder: number;
  existingCategories: Category[];
  editingCategory?: Category | null;
}

interface FormErrors {
  name?: string;
  slug?: string;
  displayOrder?: string;
  image?: string;
}

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const generateSlug = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

export const AddCategoryModal: React.FC<AddCategoryModalProps> = ({
  isOpen,
  onClose,
  onAddCategory,
  onUpdateCategory,
  nextDisplayOrder,
  existingCategories,
  editingCategory = null,
}) => {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isImageRemoved, setIsImageRemoved] = useState(false);
  const [createdCategoryId, setCreatedCategoryId] = useState<string | null>(null);
  const [updatedCategoryId, setUpdatedCategoryId] = useState<string | null>(null);
  const [displayOrder, setDisplayOrder] = useState(String(nextDisplayOrder));
  const [status, setStatus] = useState<CategoryStatus>('active');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (editingCategory) {
        setName(editingCategory.name);
        setSlug(editingCategory.slug);
        setIsSlugManuallyEdited(true);
        setDescription(editingCategory.description);
        setImagePreview(editingCategory.image);
        setDisplayOrder(String(editingCategory.displayOrder));
        setStatus(editingCategory.status);
      } else {
        setName('');
        setSlug('');
        setIsSlugManuallyEdited(false);
        setDescription('');
        setImagePreview('');
        setDisplayOrder(String(nextDisplayOrder));
        setStatus('active');
      }
      setErrors({});
      setSubmitError(null);
      setIsSubmitting(false);
      setSelectedFile(null);
      setIsImageRemoved(false);
      setCreatedCategoryId(null);
      setUpdatedCategoryId(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [isOpen, nextDisplayOrder, editingCategory]);

  if (!isOpen) return null;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({
        ...prev,
        image: 'Please select a valid image file.',
      }));
      return;
    }

    setErrors((prev) => ({ ...prev, image: undefined }));
    setSelectedFile(file);
    setIsImageRemoved(false);
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImagePreview('');
    setSelectedFile(null);
    if (editingCategory?.image) {
      setIsImageRemoved(true);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    const otherCategories = editingCategory
      ? existingCategories.filter((cat) => cat.id !== editingCategory.id)
      : existingCategories;

    if (!name.trim()) {
      nextErrors.name = 'Category name is required.';
    }

    const trimmedSlug = slug.trim();
    if (!trimmedSlug) {
      nextErrors.slug = 'Slug is required.';
    } else if (!SLUG_REGEX.test(trimmedSlug)) {
      nextErrors.slug =
        'Slug may only contain lowercase letters, numbers, and single hyphens (cannot start or end with a hyphen).';
    } else if (otherCategories.some((cat) => cat.slug.toLowerCase() === trimmedSlug)) {
      nextErrors.slug = 'This slug is already used by another category.';
    }

    const orderNum = Number(displayOrder);
    if (!displayOrder.trim() || Number.isNaN(orderNum) || orderNum < 1 || !Number.isInteger(orderNum)) {
      nextErrors.displayOrder = 'Display order must be a positive whole number (1 or greater).';
    } else if (otherCategories.some((cat) => cat.displayOrder === orderNum)) {
      nextErrors.displayOrder = 'This display order is already assigned to another category.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || isSubmitting) return;

    if (editingCategory) {
      setIsSubmitting(true);
      setSubmitError(null);
      try {
        let latestCategory: Category | null = null;

        if (!updatedCategoryId) {
          const response = await categoryService.updateCategory(editingCategory.id, {
            name: name.trim(),
            slug: slug.trim() || undefined,
            description: description.trim(),
            displayOrder: Number(displayOrder),
            status,
          });

          if (!response.success || !response.data?.category) {
            setSubmitError(response.message || 'Failed to update category.');
            return;
          }

          latestCategory = response.data.category;
          setUpdatedCategoryId(latestCategory.id);
        }

        if (selectedFile) {
          try {
            const uploadResponse = await categoryService.uploadCategoryImage(
              editingCategory.id,
              selectedFile
            );

            if (!uploadResponse.success || !uploadResponse.data?.category) {
              setSubmitError(
                'Category details were updated, but image upload failed. Click "Update Category" to retry uploading the image.'
              );
              return;
            }

            onUpdateCategory?.(uploadResponse.data.category);
            onClose();
            return;
          } catch (uploadErr: unknown) {
            const uploadMsg =
              isAxiosError(uploadErr) && uploadErr.response?.data?.message
                ? uploadErr.response.data.message
                : uploadErr instanceof Error
                  ? uploadErr.message
                  : 'Image upload failed.';
            setSubmitError(
              `Category details were updated, but image upload failed (${uploadMsg}). Click "Update Category" to retry uploading the image.`
            );
            return;
          }
        }

        if (isImageRemoved) {
          try {
            const removeResponse = await categoryService.removeCategoryImage(
              editingCategory.id
            );

            if (!removeResponse.success || !removeResponse.data?.category) {
              setSubmitError(
                'Category details were updated, but image removal failed. Click "Update Category" to retry removing the image.'
              );
              return;
            }

            onUpdateCategory?.(removeResponse.data.category);
            onClose();
            return;
          } catch (removeErr: unknown) {
            const removeMsg =
              isAxiosError(removeErr) && removeErr.response?.data?.message
                ? removeErr.response.data.message
                : removeErr instanceof Error
                  ? removeErr.message
                  : 'Image removal failed.';
            setSubmitError(
              `Category details were updated, but image removal failed (${removeMsg}). Click "Update Category" to retry removing the image.`
            );
            return;
          }
        }

        if (latestCategory) {
          onUpdateCategory?.(latestCategory);
        }
        onClose();
      } catch (err: unknown) {
        if (isAxiosError(err) && err.response?.data?.message) {
          setSubmitError(err.response.data.message);
        } else if (err instanceof Error) {
          setSubmitError(err.message);
        } else {
          setSubmitError('Unable to update category. Please try again.');
        }
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      let targetCategoryId = createdCategoryId;
      let latestCategory: Category | null = null;

      if (!targetCategoryId) {
        const response = await categoryService.createCategory({
          name: name.trim(),
          slug: slug.trim() || undefined,
          description: description.trim() || undefined,
          displayOrder: Number(displayOrder),
          status,
        });

        if (!response.success || !response.data?.category) {
          setSubmitError(response.message || 'Failed to create category.');
          return;
        }

        latestCategory = response.data.category;
        targetCategoryId = latestCategory.id;
        setCreatedCategoryId(targetCategoryId);
      }

      if (selectedFile) {
        try {
          const uploadResponse = await categoryService.uploadCategoryImage(
            targetCategoryId,
            selectedFile
          );

          if (!uploadResponse.success || !uploadResponse.data?.category) {
            setSubmitError(
              'Category was created, but image upload failed. You can retry uploading the image without creating a duplicate category.'
            );
            return;
          }

          onAddCategory(uploadResponse.data.category);
          onClose();
          return;
        } catch (uploadErr: unknown) {
          const uploadMsg =
            isAxiosError(uploadErr) && uploadErr.response?.data?.message
              ? uploadErr.response.data.message
              : uploadErr instanceof Error
                ? uploadErr.message
                : 'Image upload failed.';
          setSubmitError(
            `Category was created, but image upload failed (${uploadMsg}). Click "Add Category" to retry uploading the image without creating a duplicate category.`
          );
          return;
        }
      }

      if (latestCategory) {
        onAddCategory(latestCategory);
      }
      onClose();
    } catch (err: unknown) {
      if (isAxiosError(err) && err.response?.data?.message) {
        setSubmitError(err.response.data.message);
      } else if (err instanceof Error) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Unable to create category. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-category-title"
    >
      <div className="bg-surface border border-border rounded-lg w-full max-w-lg max-h-[90vh] flex flex-col shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h2
              id="add-category-title"
              className="font-serif text-xl text-text-main font-normal"
            >
              {editingCategory ? 'Edit Category' : 'Add Category'}
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              Create a new jewellery category for your catalog.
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

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
          {submitError && (
            <div className="p-3 rounded-md bg-red-500/10 border border-red-500/20 text-xs text-red-500">
              {submitError}
            </div>
          )}
          {/* Category Name */}
          <div>
            <label
              htmlFor="category-name"
              className="block text-xs font-medium text-text-main mb-1.5"
            >
              Category Name <span className="text-red-500">*</span>
            </label>
            <input
              id="category-name"
              type="text"
              value={name}
              onChange={(e) => {
                const nextName = e.target.value;
                setName(nextName);
                if (!isSlugManuallyEdited) {
                  setSlug(generateSlug(nextName));
                  if (errors.slug) setErrors((prev) => ({ ...prev, slug: undefined }));
                }
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="e.g., Temple Jewellery"
              className="w-full px-3.5 py-2 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors"
            />
            {errors.name && (
              <p className="text-[11px] text-red-500 mt-1">{errors.name}</p>
            )}
          </div>

          {/* Slug */}
          <div>
            <label
              htmlFor="category-slug"
              className="block text-xs font-medium text-text-main mb-1.5"
            >
              Slug <span className="text-red-500">*</span>
            </label>
            <input
              id="category-slug"
              type="text"
              value={slug}
              onChange={(e) => {
                setIsSlugManuallyEdited(true);
                setSlug(e.target.value);
                if (errors.slug) setErrors((prev) => ({ ...prev, slug: undefined }));
              }}
              placeholder="e.g., temple-jewellery"
              className="w-full px-3.5 py-2 text-xs font-mono bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors"
            />
            <p className="text-[11px] text-text-secondary mt-1">
              URL-friendly identifier (auto-generated from name, or edit manually).
            </p>
            {errors.slug && (
              <p className="text-[11px] text-red-500 mt-1">{errors.slug}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="category-description"
              className="block text-xs font-medium text-text-main mb-1.5"
            >
              Description <span className="text-text-secondary font-normal">(Optional)</span>
            </label>
            <textarea
              id="category-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description of this jewellery category..."
              className="w-full px-3.5 py-2 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors resize-none"
            />
          </div>

          {/* Category Image */}
          <div>
            <label className="block text-xs font-medium text-text-main mb-1.5">
              Category Image
            </label>

            {imagePreview ? (
              <div className="flex items-center gap-4 p-3 bg-bg border border-border rounded-md">
                <img
                  src={imagePreview}
                  alt="Category preview"
                  className="w-16 h-16 rounded-md object-cover border border-border flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-text-main font-medium">Image selected</p>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    Ready to preview in category list
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border text-xs text-red-500 hover:border-red-500/50 hover:bg-red-500/5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            ) : (
              <label
                htmlFor="category-image-input"
                className="flex flex-col items-center justify-center gap-2 p-5 border border-dashed border-border rounded-md bg-bg/60 hover:border-primary/60 cursor-pointer transition-colors"
              >
                <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <Upload className="w-4 h-4" />
                </div>
                <div className="text-center">
                  <p className="text-xs font-medium text-text-main">
                    Click to upload category image
                  </p>
                  <p className="text-[11px] text-text-secondary mt-0.5 flex items-center justify-center gap-1">
                    <ImageIcon className="w-3 h-3" />
                    PNG, JPG, WEBP supported
                  </p>
                </div>
              </label>
            )}

            <input
              ref={fileInputRef}
              id="category-image-input"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
            {errors.image && (
              <p className="text-[11px] text-red-500 mt-1">{errors.image}</p>
            )}
          </div>

          {/* Display Order & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="category-display-order"
                className="block text-xs font-medium text-text-main mb-1.5"
              >
                Display Order <span className="text-red-500">*</span>
              </label>
              <input
                id="category-display-order"
                type="number"
                min={1}
                step={1}
                value={displayOrder}
                onChange={(e) => {
                  setDisplayOrder(e.target.value);
                  if (errors.displayOrder) {
                    setErrors((prev) => ({ ...prev, displayOrder: undefined }));
                  }
                }}
                className="w-full px-3.5 py-2 text-xs bg-bg border border-border rounded-md text-text-main focus:outline-none focus:border-primary transition-colors"
              />
              {errors.displayOrder && (
                <p className="text-[11px] text-red-500 mt-1">{errors.displayOrder}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="category-status"
                className="block text-xs font-medium text-text-main mb-1.5"
              >
                Status
              </label>
              <select
                id="category-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as CategoryStatus)}
                className="w-full px-3.5 py-2 text-xs bg-bg border border-border rounded-md text-text-main focus:outline-none focus:border-primary transition-colors"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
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
              disabled={isSubmitting}
              className="px-4 py-2 rounded-md bg-primary text-surface text-xs font-medium tracking-wide hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {editingCategory
                ? isSubmitting
                  ? 'Updating...'
                  : 'Update Category'
                : isSubmitting
                  ? 'Adding...'
                  : 'Add Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCategoryModal;

