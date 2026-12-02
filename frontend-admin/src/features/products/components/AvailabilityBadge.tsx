import React from 'react';
import { FulfilmentType } from '../types/product.types';

interface AvailabilityBadgeProps {
  fulfilmentType?: FulfilmentType;
  className?: string;
  size?: 'sm' | 'md';
}

/**
 * Visual badge displaying fulfilment type:
 * - ready_to_ship: Ready to Ship
 * - made_to_order: Made to Order
 */
export const AvailabilityBadge: React.FC<AvailabilityBadgeProps> = ({
  fulfilmentType,
  className = '',
  size = 'sm',
}) => {
  const sizeClasses =
    size === 'sm'
      ? 'text-[9px] sm:text-[10px] px-2 py-0.5'
      : 'text-[10px] sm:text-[11px] px-2.5 py-1';

  const labelMap: Record<FulfilmentType, string> = {
    ready_to_ship: 'Ready to Ship',
    made_to_order: 'Made to Order',
  };

  const styleMap: Record<FulfilmentType, string> = {
    ready_to_ship:
      'bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 dark:bg-emerald-950/90 dark:text-emerald-300 dark:border-emerald-500/40',
    made_to_order:
      'bg-[#2c2217]/90 text-[#e6c98c] border border-primary/40 dark:bg-[#1a1712]/95 dark:text-[#f0d499] dark:border-primary/50',
  };

  const dotColor: Record<FulfilmentType, string> = {
    ready_to_ship: 'bg-emerald-400',
    made_to_order: 'bg-primary',
  };

  const label = fulfilmentType ? labelMap[fulfilmentType] : 'Unassigned';
  const style = fulfilmentType
    ? styleMap[fulfilmentType]
    : 'bg-zinc-800/80 text-zinc-300 border border-zinc-500/30';
  const dot = fulfilmentType ? dotColor[fulfilmentType] : 'bg-zinc-400';

  return (
    <span
      className={`inline-flex items-center gap-1.5 uppercase font-sans tracking-[0.14em] font-medium backdrop-blur-sm rounded-none shadow-sm ${sizeClasses} ${style} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 animate-pulse ${dot}`} />
      <span>{label}</span>
    </span>
  );
};

