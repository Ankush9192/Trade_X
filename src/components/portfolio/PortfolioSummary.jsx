import React from 'react';
import { Wallet, PieChart, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { formatINR, formatPercent } from '../../utils/formatters';

export const PortfolioSummary = ({
  totalPortfolioValue = 0,
  cashBalance = 0,
  totalInvested = 0,
  totalPnL = 0,
  totalPnLPercent = 0,
  todaysPnL = 0,
}) => {
  const isTotalGain = totalPnL >= 0;
  const isTodayGain = todaysPnL >= 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Portfolio Value */}
      <div className="bg-surface border border-border rounded-2xl p-5 relative overflow-hidden group">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Total Portfolio Value
          </span>
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <PieChart className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-bold font-mono text-white tracking-tight">
          {formatINR(totalPortfolioValue)}
        </div>
        <div className="flex items-center gap-1.5 mt-2 text-xs font-mono">
          <span className="text-slate-400">Cash + Holdings</span>
        </div>
      </div>

      {/* Available Cash */}
      <div className="bg-surface border border-border rounded-2xl p-5 relative overflow-hidden group">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Available Cash
          </span>
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Wallet className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-bold font-mono text-white tracking-tight">
          {formatINR(cashBalance)}
        </div>
        <div className="flex items-center gap-1.5 mt-2 text-xs font-mono text-slate-400">
          <span>Ready to deploy</span>
        </div>
      </div>

      {/* Total Invested */}
      <div className="bg-surface border border-border rounded-2xl p-5 relative overflow-hidden group">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Invested Amount
          </span>
          <div className="p-2 rounded-xl bg-slate-800 text-slate-400 border border-slate-700">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-bold font-mono text-white tracking-tight">
          {formatINR(totalInvested)}
        </div>
        <div className="flex items-center gap-1.5 mt-2 text-xs font-mono text-slate-400">
          <span>Cost basis of active holdings</span>
        </div>
      </div>

      {/* Total Returns / P&L */}
      <div className="bg-surface border border-border rounded-2xl p-5 relative overflow-hidden group">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Overall Returns (P&L)
          </span>
          <div
            className={`p-2 rounded-xl border ${
              isTotalGain
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
            }`}
          >
            {isTotalGain ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
          </div>
        </div>
        <div
          className={`text-2xl font-bold font-mono tracking-tight ${
            isTotalGain ? 'text-emerald-400' : 'text-rose-400'
          }`}
        >
          {isTotalGain ? '+' : ''}
          {formatINR(totalPnL)}
        </div>
        <div className="flex items-center gap-2 mt-2 text-xs font-mono">
          <span
            className={`font-semibold ${
              isTotalGain ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {formatPercent(totalPnLPercent)}
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-400">
            Day: {isTodayGain ? '+' : ''}{formatINR(todaysPnL)}
          </span>
        </div>
      </div>
    </div>
  );
};
