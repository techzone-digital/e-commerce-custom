import React from 'react';
import { Upload, Trash2 } from 'lucide-react';

interface ProductImagesSectionProps {
  imagePreviews: string[];
  maxImages: number;
  fileInputRef: React.RefObject<HTMLInputElement>;
  error?: string;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: (index: number) => void;
}

export const ProductImagesSection: React.FC<ProductImagesSectionProps> = ({
  imagePreviews,
  maxImages,
  fileInputRef,
  error,
  onImageUpload,
  onRemoveImage,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-2">
        <h3 className="text-xs uppercase tracking-wider font-semibold text-text-secondary">
          Images <span className="text-red-500">*</span>
        </h3>
        <span className="text-[11px] text-text-secondary">
          {imagePreviews.length} / {maxImages} uploaded
        </span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={onImageUpload}
        disabled={imagePreviews.length >= maxImages}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={imagePreviews.length >= maxImages}
        className="w-full py-5 px-4 rounded-md border border-dashed border-border bg-bg/50 hover:border-primary/60 flex flex-col items-center justify-center gap-2 text-text-secondary hover:text-text-main transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Upload className="w-5 h-5" />
        <span className="text-xs font-medium">
          {imagePreviews.length >= maxImages
            ? `Maximum of ${maxImages} images reached`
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
                onClick={() => onRemoveImage(index)}
                aria-label={`Remove ${index === 0 ? 'Primary' : `Image ${index + 1}`}`}
                className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/60 text-white hover:bg-red-600 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-[11px] text-red-500 mt-1">{error}</p>}
    </div>
  );
};
