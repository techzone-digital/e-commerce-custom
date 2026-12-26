import React from 'react';
import { CheckCircle2, MapPin, Pencil, Trash2 } from 'lucide-react';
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
      className={`bg-surface border rounded-sm p-5 transition-colors flex flex-col justify-between gap-4 ${
        selectable ? 'cursor-pointer' : ''
      } ${
        isSelected
          ? 'border-primary ring-1 ring-primary'
          : 'border-border hover:border-primary/50'
      }`}
    >
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-serif text-lg text-text-main font-medium">
              {address.fullName}
            </h3>
            {address.isDefault && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] uppercase tracking-wider font-sans font-medium bg-primary/10 text-primary border border-primary/30 rounded-sm">
                <CheckCircle2 className="w-3 h-3" />
                Default
              </span>
            )}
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
        className="flex items-center flex-wrap gap-3 pt-3 border-t border-border"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onEdit(address)}
          disabled={isSubmitting}
          aria-label={`Edit address for ${address.fullName}`}
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-sans text-text-secondary hover:text-primary transition-colors disabled:opacity-50"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit
        </button>

        <button
          type="button"
          onClick={() => onDelete(address)}
          disabled={isSubmitting}
          aria-label={`Delete address for ${address.fullName}`}
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-sans text-text-secondary hover:text-red-600 transition-colors disabled:opacity-50"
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
            className="ml-auto inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-sans text-primary hover:text-primary/80 transition-colors disabled:opacity-50"
          >
            <MapPin className="w-3.5 h-3.5" />
            Set Default
          </button>
        )}
      </div>
    </div>
  );
};

export default AddressCard;

