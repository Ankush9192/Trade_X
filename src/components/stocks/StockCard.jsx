import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../common/Badge';
import { Sparkline } from '../charts/Sparkline';
import { formatINR } from '../../utils/formatters';

export const StockCard = ({
  stock,
  isIndex = false,
  onClick,
  showSparkline = true,
}) => {
  const isPositive = stock.change >= 0;
  const priceDisplay = isIndex
    ? stock.value.toLocaleString('en-IN', { minimumFractionDigits: 2 })
    : formatINR(stock.price);

  const cardContent = (
    <div className="bg-surface hover:bg-card-hover/90 border border-border hover:border-slate-700/80 transition-all duration-200 rounded-xl p-4 flex flex-col justify-between h-full group">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
            {stock.symbol}
          </div>
          <div className="text-sm font-semibold text-slate-100 group-hover:text-white line-clamp-1">
            {stock.name}
          </div>
        </div>
        <Badge value={stock.percentChange} size="xs" />
      </div>

      <div className="flex items-end justify-between mt-2">
        <div>
          <div className="text-lg font-bold text-white font-mono tracking-tight">
            {priceDisplay}
          </div>
          <div
            className={`text-xs font-mono font-medium mt-0.5 ${
              isPositive ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {isPositive ? '+' : ''}
            {isIndex ? stock.change.toFixed(2) : formatINR(stock.change)} ({stock.percentChange.toFixed(2)}%)
          </div>
        </div>

        {showSparkline && stock.sparkline && (
          <div className="w-24">
            <Sparkline
              data={stock.sparkline}
              isPositive={isPositive}
              width={96}
              height={32}
            />
          </div>
        )}
      </div>
    </div>
  );

  if (isIndex) {
    return cardContent;
  }

  return (
    <Link to={`/stocks/${stock.symbol}`} className="block h-full">
      {cardContent}
    </Link>
  );
};
