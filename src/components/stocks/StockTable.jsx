import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ChevronRight } from 'lucide-react';
import { Badge } from '../common/Badge';
import { Sparkline } from '../charts/Sparkline';
import { formatINR } from '../../utils/formatters';
import { useTrading } from '../../context/TradingContext';

export const StockTable = ({
  stocks = [],
  showWatchlistAction = true,
}) => {
  const { isInWatchlist, toggleWatchlist } = useTrading();

  if (stocks.length === 0) {
    return (
      <div className="text-center py-12 bg-surface/50 rounded-xl border border-border">
        <p className="text-slate-400 text-sm">No stocks found matching your criteria.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-surface">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-900/80 text-xs uppercase tracking-wider text-slate-400 border-b border-border select-none">
          <tr>
            {showWatchlistAction && <th className="w-10 px-3 py-3 text-center"></th>}
            <th className="px-4 py-3 font-semibold">Stock</th>
            <th className="px-4 py-3 font-semibold text-right">Price</th>
            <th className="px-4 py-3 font-semibold text-right">24h Change</th>
            <th className="px-4 py-3 font-semibold text-right">Trend</th>
            <th className="px-4 py-3 font-semibold text-right">Market Cap</th>
            <th className="px-4 py-3 font-semibold text-center">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60 font-sans">
          {stocks.map((stock) => {
            const isFav = isInWatchlist(stock.symbol);
            const isPositive = stock.change >= 0;
            const history1D = stock.history?.['1D']?.map((h) => h.price) || [
              stock.price - stock.change,
              stock.price,
            ];

            return (
              <tr
                key={stock.symbol}
                className="hover:bg-card-hover/50 transition-colors group"
              >
                {/* Watchlist Star */}
                {showWatchlistAction && (
                  <td className="px-3 py-4 text-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWatchlist(stock.symbol);
                      }}
                      className={`p-1.5 rounded-md transition-colors ${
                        isFav
                          ? 'text-amber-400 hover:text-amber-300'
                          : 'text-slate-600 hover:text-slate-300'
                      }`}
                      title={isFav ? 'Remove from Watchlist' : 'Add to Watchlist'}
                    >
                      <Star
                        className={`w-4 h-4 ${isFav ? 'fill-amber-400' : ''}`}
                      />
                    </button>
                  </td>
                )}

                {/* Name & Symbol */}
                <td className="px-4 py-4">
                  <Link
                    to={`/stocks/${stock.symbol}`}
                    className="flex flex-col group-hover:text-white"
                  >
                    <span className="font-semibold text-slate-100 flex items-center gap-2">
                      {stock.name}
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/60 font-normal">
                        {stock.sector}
                      </span>
                    </span>
                    <span className="text-xs text-slate-400 font-mono mt-0.5">
                      {stock.symbol}
                    </span>
                  </Link>
                </td>

                {/* Price */}
                <td className="px-4 py-4 text-right font-mono font-medium text-slate-100">
                  {formatINR(stock.price)}
                </td>

                {/* Change */}
                <td className="px-4 py-4 text-right">
                  <div className="flex flex-col items-end">
                    <Badge value={stock.percentChange} size="xs" />
                    <span
                      className={`text-[11px] font-mono mt-1 ${
                        isPositive ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {isPositive ? '+' : ''}
                      {formatINR(stock.change)}
                    </span>
                  </div>
                </td>

                {/* Mini Sparkline */}
                <td className="px-4 py-4 text-right">
                  <div className="inline-block w-20">
                    <Sparkline
                      data={history1D}
                      isPositive={isPositive}
                      width={80}
                      height={24}
                    />
                  </div>
                </td>

                {/* Market Cap */}
                <td className="px-4 py-4 text-right text-xs text-slate-400 font-mono">
                  {stock.marketCap}
                </td>

                {/* Action Button */}
                <td className="px-4 py-4 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Link
                      to={`/stocks/${stock.symbol}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 rounded-lg transition-all"
                    >
                      <span>View</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
