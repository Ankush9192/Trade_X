import React from 'react';
import { useTrading } from '../context/TradingContext';
import { TransactionTable } from '../components/transactions/TransactionTable';
import { formatINR } from '../utils/formatters';

export const TransactionsPage = () => {
  const { transactions } = useTrading();

  const buyCount = transactions.filter((t) => t.type === 'BUY').length;
  const sellCount = transactions.filter((t) => t.type === 'SELL').length;
  const totalVolume = transactions.reduce((sum, t) => sum + (t.total || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h1 className="text-2xl font-bold text-white tracking-tight">Order & Transaction History</h1>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              MongoDB Audit Log
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Complete audit trail of all executed virtual buy and sell market orders.
          </p>
        </div>
      </div>

      {/* Quick Transaction Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface border border-border rounded-xl p-4">
          <div className="text-xs text-slate-400 mb-1">Total Executed Trades</div>
          <div className="text-xl font-bold font-mono text-white">{transactions.length}</div>
        </div>

        <div className="bg-surface border border-border rounded-xl p-4">
          <div className="text-xs text-slate-400 mb-1">Buy vs Sell Split</div>
          <div className="text-sm font-mono font-medium text-slate-200 flex items-center gap-2">
            <span className="text-emerald-400">{buyCount} Buys</span>
            <span className="text-slate-500">•</span>
            <span className="text-rose-400">{sellCount} Sells</span>
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl p-4">
          <div className="text-xs text-slate-400 mb-1">Cumulative Turnover</div>
          <div className="text-xl font-bold font-mono text-indigo-400">
            {formatINR(totalVolume)}
          </div>
        </div>
      </div>

      {/* Main Table */}
      <TransactionTable transactions={transactions} />
    </div>
  );
};
