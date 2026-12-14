import React from 'react';
import { Link } from 'react-router-dom';
import { formatINR, formatPercent } from '../../utils/formatters';

export const HoldingsTable = ({ holdings = [] }) => {
  if (holdings.length === 0) {
    return (
      <div className="bg-surface rounded-2xl border border-border p-12 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-4 border border-slate-700">
            📊
          </div>
          <h4 className="text-base font-semibold text-white mb-1">No Holdings Yet</h4>
          <p className="text-sm text-slate-400 mb-6">
            You don't own any stocks right now. Explore the market and place your first virtual trade!
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-xl transition-all shadow-md"
          >
            Explore Stocks
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-900/80 text-xs uppercase tracking-wider text-slate-400 border-b border-border select-none">
          <tr>
            <th className="px-5 py-3.5 font-semibold">Stock</th>
            <th className="px-5 py-3.5 font-semibold text-right">Shares</th>
            <th className="px-5 py-3.5 font-semibold text-right">Avg Price</th>
            <th className="px-5 py-3.5 font-semibold text-right">Current Price</th>
            <th className="px-5 py-3.5 font-semibold text-right">Current Value</th>
            <th className="px-5 py-3.5 font-semibold text-right">Total P&L</th>
            <th className="px-5 py-3.5 font-semibold text-center">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {holdings.map((item) => {
            const isProfit = item.pnl >= 0;

            return (
              <tr
                key={item.symbol}
                className="hover:bg-card-hover/40 transition-colors group"
              >
                {/* Stock details */}
                <td className="px-5 py-4">
                  <Link to={`/stocks/${item.symbol}`} className="block">
                    <div className="font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors">
                      {item.name}
                    </div>
                    <div className="text-xs font-mono text-slate-400 mt-0.5">
                      {item.symbol}
                    </div>
                  </Link>
                </td>

                {/* Shares */}
                <td className="px-5 py-4 text-right font-mono font-medium text-slate-100">
                  {item.shares}
                </td>

                {/* Average Price */}
                <td className="px-5 py-4 text-right font-mono text-slate-300">
                  {formatINR(item.averagePrice)}
                </td>

                {/* Current Price */}
                <td className="px-5 py-4 text-right font-mono text-slate-100">
                  {formatINR(item.currentPrice)}
                </td>

                {/* Current Value */}
                <td className="px-5 py-4 text-right font-mono font-semibold text-slate-100">
                  {formatINR(item.currentValue)}
                </td>

                {/* P&L */}
                <td className="px-5 py-4 text-right">
                  <div className="flex flex-col items-end">
                    <span
                      className={`font-mono font-semibold text-sm ${
                        isProfit ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {isProfit ? '+' : ''}
                      {formatINR(item.pnl)}
                    </span>
                    <span
                      className={`text-xs font-mono mt-0.5 ${
                        isProfit ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      ({formatPercent(item.pnlPercent)})
                    </span>
                  </div>
                </td>

                {/* Action */}
                <td className="px-5 py-4 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Link
                      to={`/stocks/${item.symbol}`}
                      className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg border border-slate-700 transition-colors inline-flex items-center gap-1"
                    >
                      <span>Trade</span>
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
