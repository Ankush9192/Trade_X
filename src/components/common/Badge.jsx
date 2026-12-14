import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { formatPercent } from '../../utils/formatters';

export const Badge = ({ value, showIcon = true, size = 'sm', className = '' }) => {
  const isPositive = value > 0;
  const isNegative = value < 0;

  let bgClass = 'bg-slate-800 text-slate-400 border-slate-700';

  if (isPositive) {
    bgClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
  } else if (isNegative) {
    bgClass = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
  }

  const sizeClasses = {
    xs: 'text-xs px-1.5 py-0.5 gap-1',
    sm: 'text-xs px-2 py-0.5 font-medium gap-1',
    md: 'text-sm px-2.5 py-1 font-medium gap-1.5',
    lg: 'text-base px-3 py-1.5 font-semibold gap-2',
  }[size] || 'text-xs px-2 py-0.5 gap-1';

  return (
    <span
      className={`inline-flex items-center rounded-md border ${bgClass} ${sizeClasses} ${className}`}
    >
      {showIcon && (
        <>
          {isPositive && <TrendingUp className="w-3.5 h-3.5 stroke-[2.5]" />}
          {isNegative && <TrendingDown className="w-3.5 h-3.5 stroke-[2.5]" />}
          {!isPositive && !isNegative && <Minus className="w-3.5 h-3.5 stroke-[2]" />}
        </>
      )}
      <span>{formatPercent(value)}</span>
    </span>
  );
};
