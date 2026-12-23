import React from 'react';
import { SpecFieldConfig } from '../config/productSpecConfig';

interface ProductSpecsSectionProps {
  fields: SpecFieldConfig[];
  specValues: Record<string, string>;
  specErrors?: Record<string, string>;
  isSpecFieldVisible: (fieldKey: string) => boolean;
  onSpecChange: (key: string, value: string) => void;
}

export const ProductSpecsSection: React.FC<ProductSpecsSectionProps> = ({
  fields,
  specValues,
  specErrors,
  isSpecFieldVisible,
  onSpecChange,
}) => {
  return (
    <>
      {fields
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
                onChange={(e) => onSpecChange(field.key, e.target.value)}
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
                onChange={(e) => onSpecChange(field.key, e.target.value)}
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
                  onChange={(e) => onSpecChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors"
                />
                {specErrors?.[field.key] && (
                  <p className="text-[11px] text-red-500 mt-1">
                    {specErrors[field.key]}
                  </p>
                )}
              </>
            ) : (
              <input
                type="text"
                value={specValues[field.key] ?? ''}
                onChange={(e) => onSpecChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                className="w-full px-3 py-2 text-xs bg-bg border border-border rounded-md text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-primary transition-colors"
              />
            )}
          </div>
        ))}
    </>
  );
};

