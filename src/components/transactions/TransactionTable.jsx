import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Clock } from 'lucide-react';
import { formatINR, formatDate } from '../../utils/formatters';

export const TransactionTable = ({ transactions = [] }) => {
  const [filter, setFilter] = useState('ALL'); // 'ALL' | 'BUY' | 'SELL'

  const filtered = transactions.filter((tx) => {
    if (filter === 'ALL') return true;
    return tx.type === filter;
  });

  return (
    <div className="bg-surface rounded-2xl border border-border overflow-hidden">
      {/* Filter Tabs */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-slate-900/40">
        <div className="flex items-center gap-2">
          {['ALL', 'BUY', 'SELL'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === tab
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-850 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {tab === 'ALL' ? 'All Orders' : tab === 'BUY' ? 'Buy Orders' : 'Sell Orders'}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-400 font-mono">
          Total: {filtered.length}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-sm">
          No transactions found for this filter.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900/80 text-xs uppercase tracking-wider text-slate-400 border-b border-border select-none">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Type</th>
                <th className="px-5 py-3.5 font-semibold">Stock</th>
                <th className="px-5 py-3.5 font-semibold text-right">Quantity</th>
                <th className="px-5 py-3.5 font-semibold text-right">Execution Price</th>
                <th className="px-5 py-3.5 font-semibold text-right">Total Amount</th>
                <th className="px-5 py-3.5 font-semibold">Date & Time</th>
                <th className="px-5 py-3.5 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.map((tx) => {
                const isBuy = tx.type === 'BUY';

                return (
                  <tr
                    key={tx.id}
                    className="hover:bg-card-hover/40 transition-colors"
                  >
                    {/* Type Badge */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border ${
                          isBuy
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}
                      >
                        {isBuy ? (
                          <ArrowDownLeft className="w-3.5 h-3.5 stroke-[2.5]" />
                        ) : (
                          <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
                        )}
                        <span>{tx.type}</span>
                      </span>
                    </td>

                    {/* Stock */}
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-100">{tx.name}</div>
                      <div className="text-xs font-mono text-slate-400">{tx.symbol}</div>
                    </td>

                    {/* Quantity */}
                    <td className="px-5 py-4 text-right font-mono font-medium text-slate-100">
                      {tx.quantity}
                    </td>

                    {/* Execution Price */}
                    <td className="px-5 py-4 text-right font-mono text-slate-300">
                      {formatINR(tx.price)}
                    </td>

                    {/* Total */}
                    <td className="px-5 py-4 text-right font-mono font-semibold text-white">
                      {formatINR(tx.total)}
                    </td>

                    {/* Date */}
                    <td className="px-5 py-4 text-xs font-mono text-slate-400 whitespace-nowrap">
                      {formatDate(tx.date)}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Completed</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
