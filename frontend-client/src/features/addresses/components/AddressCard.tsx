import React from 'react';
import { CheckCircle2, Pencil, Star, Trash2 } from 'lucide-react';
import { Address } from '../types/address.types';

export interface AddressCardProps {
  address: Address;
  selectable?: boolean;
  isSelected?: boolean;
  isSubmitting?: boolean;
  onSelect?: (address: Address) => void;
  onEdit: (address: Address) => void;
  onDelete: (address: Address) => void;
  onSetDefault: (address: Address) => void;
}

export const AddressCard: React.FC<AddressCardProps> = ({
  address,
  selectable = false,
  isSelected = false,
  isSubmitting = false,
  onSelect,
  onEdit,
  onDelete,
  onSetDefault,
}) => {
  const handleCardClick = () => {
    if (selectable && onSelect) {
      onSelect(address);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      role={selectable ? 'button' : undefined}
      tabIndex={selectable ? 0 : undefined}
      onKeyDown={
        selectable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleCardClick();
              }
            }
          : undefined
      }
      className={`bg-surface border rounded-md p-6 transition-all flex flex-col justify-between gap-5 shadow-[0_2px_10px_rgba(23,23,21,0.03)] ${
        selectable ? 'cursor-pointer' : ''
      } ${
        isSelected || address.isDefault
          ? 'border-primary ring-1 ring-primary/25'
          : 'border-border hover:border-primary/60'
      }`}
    >
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 flex-wrap">
            {address.isDefault && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] font-sans font-semibold bg-primary/15 text-primary border border-primary/40 rounded-sm">
                <CheckCircle2 className="w-3 h-3 text-primary" />
                Default
              </span>
            )}
            <h3 className="font-serif text-lg text-text-main font-medium">
              {address.fullName}
            </h3>
          </div>

          {selectable && isSelected && (
            <span className="text-[11px] uppercase tracking-wider font-sans font-medium text-primary">
              Selected
            </span>
          )}
        </div>

        <p className="text-sm text-text-secondary font-sans">
          +91 {address.phone}
        </p>

        <div className="text-sm text-text-main font-sans leading-relaxed space-y-0.5">
          <p>{address.addressLine1}</p>
          {address.addressLine2 && <p>{address.addressLine2}</p>}
          {address.landmark && (
            <p className="text-text-secondary text-xs">
              Landmark: {address.landmark}
            </p>
          )}
          <p>
            {address.city}, {address.state} – {address.pincode}
          </p>
          <p className="text-text-secondary text-xs">{address.country}</p>
        </div>
      </div>

      <div
        className="flex items-center flex-wrap gap-4 pt-3.5 border-t border-border"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onEdit(address)}
          disabled={isSubmitting}
          aria-label={`Edit address for ${address.fullName}`}
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] font-sans font-medium text-text-secondary hover:text-text-main transition-colors disabled:opacity-50"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit
        </button>

        <button
          type="button"
          onClick={() => onDelete(address)}
          disabled={isSubmitting}
          aria-label={`Delete address for ${address.fullName}`}
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] font-sans font-medium text-text-secondary hover:text-red-600 dark:hover:text-red-400 transition-colors disabled:opacity-50"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete
        </button>

        {!address.isDefault && (
          <button
            type="button"
            onClick={() => onSetDefault(address)}
            disabled={isSubmitting}
            aria-label={`Set address for ${address.fullName} as default`}
            className="ml-auto inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] font-sans font-medium text-primary hover:text-primary-hover transition-colors disabled:opacity-50"
          >
            <Star className="w-3.5 h-3.5" />
            Set as Default
          </button>
        )}
      </div>
    </div>
  );
};

export default AddressCard;

