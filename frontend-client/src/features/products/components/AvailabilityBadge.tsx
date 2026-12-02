import React from 'react';
import { FulfilmentType } from '../types/product.types';

interface AvailabilityBadgeProps {
  fulfilmentType: FulfilmentType;
  customisationAvailable?: boolean;
  className?: string;
  size?: 'sm' | 'md';
}

const FULFILMENT_LABELS: Record<FulfilmentType, string> = {
  ready_to_ship: 'Ready to Ship',
  made_to_order: 'Made to Order',
};

/**
 * Visual badge displaying fulfilment status and optional customisable label:
 * - ready_to_ship: Ready to Ship
 * - made_to_order: Made to Order
 * - customisationAvailable: Separate Customisable badge
 */
export const AvailabilityBadge: React.FC<AvailabilityBadgeProps> = ({
  fulfilmentType,
  customisationAvailable = false,
  className = '',
  size = 'sm',
}) => {
  const sizeClasses =
    size === 'sm'
      ? 'text-[9px] sm:text-[10px] px-2 py-0.5'
      : 'text-[10px] sm:text-[11px] px-2.5 py-1';

  const styleMap: Record<FulfilmentType, string> = {
    ready_to_ship:
      'bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 dark:bg-emerald-950/90 dark:text-emerald-300 dark:border-emerald-500/40',
    made_to_order:
      'bg-amber-950/80 text-amber-200 border border-amber-500/30 dark:bg-amber-950/90 dark:text-amber-200 dark:border-amber-500/40',
  };

  const dotColor: Record<FulfilmentType, string> = {
    ready_to_ship: 'bg-emerald-400',
    made_to_order: 'bg-amber-400',
  };

  return (
    <div className={`inline-flex flex-wrap items-center gap-1.5 ${className}`}>
      <span
        className={`inline-flex items-center gap-1.5 uppercase font-sans tracking-[0.14em] font-medium backdrop-blur-sm rounded-none shadow-sm ${sizeClasses} ${styleMap[fulfilmentType]}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 animate-pulse ${dotColor[fulfilmentType]}`} />
        <span>{FULFILMENT_LABELS[fulfilmentType]}</span>
      </span>

      {customisationAvailable && (
        <span
          className={`inline-flex items-center gap-1.5 uppercase font-sans tracking-[0.14em] font-medium backdrop-blur-sm rounded-none shadow-sm ${sizeClasses} bg-[#2c2217]/90 text-[#e6c98c] border border-primary/40 dark:bg-[#1a1712]/95 dark:text-[#f0d499] dark:border-primary/50`}
        >
          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 animate-pulse bg-primary" />
          <span>Customisable</span>
        </span>
      )}
    </div>
  );
};

