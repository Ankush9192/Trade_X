import React from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useTrading } from '../context/TradingContext';
import { PortfolioSummary } from '../components/portfolio/PortfolioSummary';
import { HoldingsTable } from '../components/portfolio/HoldingsTable';

export const PortfolioPage = () => {
  const {
    totalPortfolioValue,
    cashBalance,
    totalInvested,
    totalPnL,
    totalPnLPercent,
    todaysPnL,
    holdingsList,
  } = useTrading();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h1 className="text-2xl font-bold text-white tracking-tight">Portfolio & Holdings</h1>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              MongoDB Synced
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Valuation calculated on backend from cached market prices and stored holdings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Buy More Stocks</span>
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <PortfolioSummary
        totalPortfolioValue={totalPortfolioValue}
        cashBalance={cashBalance}
        totalInvested={totalInvested}
        totalPnL={totalPnL}
        totalPnLPercent={totalPnLPercent}
        todaysPnL={todaysPnL}
      />

      {/* Asset Distribution Bar */}
      {totalPortfolioValue > 0 && (
        <div className="bg-surface border border-border rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-slate-300">Capital Allocation</span>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="text-indigo-400">
                Stocks: {(( (totalPortfolioValue - cashBalance) / totalPortfolioValue ) * 100).toFixed(1)}%
              </span>
              <span className="text-emerald-400">
                Cash: {(( cashBalance / totalPortfolioValue ) * 100).toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Dual Progress Bar */}
          <div className="h-3 w-full bg-slate-900 rounded-full overflow-hidden flex">
            <div
              style={{
                width: `${Math.max(
                  0,
                  Math.min(100, ((totalPortfolioValue - cashBalance) / totalPortfolioValue) * 100)
                )}%`,
              }}
              className="bg-indigo-500 transition-all duration-500"
              title="Equities"
            />
            <div
              style={{
                width: `${Math.max(
                  0,
                  Math.min(100, (cashBalance / totalPortfolioValue) * 100)
                )}%`,
              }}
              className="bg-emerald-500 transition-all duration-500"
              title="Cash"
            />
          </div>
        </div>
      )}

      {/* Holdings Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
            All Current Holdings ({holdingsList.length})
          </h2>
          <span className="text-xs text-slate-500 font-mono">
            Auto-refreshed upon order execution
          </span>
        </div>

        <HoldingsTable holdings={holdingsList} />
      </div>
    </div>
  );
};
