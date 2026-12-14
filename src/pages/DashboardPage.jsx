import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowRight, Zap } from 'lucide-react';
import { stockService } from '../services/stockService';
import { useTrading } from '../context/TradingContext';
import { PortfolioSummary } from '../components/portfolio/PortfolioSummary';
import { StockCard } from '../components/stocks/StockCard';
import { PriceChart } from '../components/charts/PriceChart';
import { StockTable } from '../components/stocks/StockTable';
import { formatINR } from '../utils/formatters';

export const DashboardPage = () => {
  const [marketIndices, setMarketIndices] = useState([]);
  const [popularStocks, setPopularStocks] = useState([]);
  const [allStocks, setAllStocks] = useState([]);
  const [loading, setLoading] = useState(true);

  const {
    totalPortfolioValue,
    cashBalance,
    totalInvested,
    totalPnL,
    totalPnLPercent,
    todaysPnL,
    holdingsList,
  } = useTrading();

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [indices, popular, stocks] = await Promise.all([
          stockService.getMarketIndices(),
          stockService.getPopularStocks(),
          stockService.getStocks(),
        ]);
        setMarketIndices(indices);
        setPopularStocks(popular);
        setAllStocks(stocks);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  // Synthetic portfolio performance history based on active value
  const portfolioHistory = {
    '1D': [
      { time: '09:15', price: totalPortfolioValue - (todaysPnL * 0.9) },
      { time: '10:30', price: totalPortfolioValue - (todaysPnL * 0.5) },
      { time: '11:45', price: totalPortfolioValue - (todaysPnL * 0.6) },
      { time: '13:00', price: totalPortfolioValue - (todaysPnL * 0.2) },
      { time: '14:15', price: totalPortfolioValue - (todaysPnL * 0.1) },
      { time: '15:30', price: totalPortfolioValue },
    ],
    '1W': [
      { time: 'Mon', price: totalPortfolioValue - 1200 },
      { time: 'Tue', price: totalPortfolioValue - 650 },
      { time: 'Wed', price: totalPortfolioValue - 900 },
      { time: 'Thu', price: totalPortfolioValue - 200 },
      { time: 'Fri', price: totalPortfolioValue },
    ],
    '1M': [
      { time: 'Week 1', price: totalPortfolioValue - 3200 },
      { time: 'Week 2', price: totalPortfolioValue - 1800 },
      { time: 'Week 3', price: totalPortfolioValue - 850 },
      { time: 'Week 4', price: totalPortfolioValue },
    ],
    '1Y': [
      { time: 'Q1', price: 95000 },
      { time: 'Q2', price: 98400 },
      { time: 'Q3', price: 101200 },
      { time: 'Q4', price: totalPortfolioValue },
    ],
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-surface via-[#141d2e] to-surface border border-border rounded-2xl p-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
              Virtual Trading Desk
            </span>
            <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
              End-of-day market data • Alpha Vantage
            </span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Market Dashboard
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Simulate equity trading with Node/Express REST backend and MongoDB persistence.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-950 transition-all"
          >
            <Compass className="w-4 h-4" />
            <span>Explore 10+ Stocks</span>
          </Link>
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-all"
          >
            <span>My Portfolio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Portfolio Summary Metrics */}
      <PortfolioSummary
        totalPortfolioValue={totalPortfolioValue}
        cashBalance={cashBalance}
        totalInvested={totalInvested}
        totalPnL={totalPnL}
        totalPnLPercent={totalPnLPercent}
        todaysPnL={todaysPnL}
      />

      {/* Market Overview Section (NIFTY 50, SENSEX, NASDAQ) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
            Market Indices
          </h3>
          <span className="text-xs text-slate-500 font-mono">Market Benchmarks</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {marketIndices.map((index) => (
            <StockCard key={index.symbol} stock={index} isIndex={true} />
          ))}
        </div>
      </section>

      {/* Chart & Popular Stocks Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Portfolio Performance Chart */}
        <div className="lg:col-span-2 bg-surface rounded-2xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white">Portfolio Performance</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Current Valuation: <span className="font-mono text-slate-200 font-semibold">{formatINR(totalPortfolioValue)}</span>
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
              <Zap className="w-3.5 h-3.5" />
              <span>Real-time calculation</span>
            </div>
          </div>

          <PriceChart history={portfolioHistory} height={260} />
        </div>

        {/* Popular Stocks Widget */}
        <div className="bg-surface rounded-2xl border border-border p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white">Popular Stocks</h3>
              <Link
                to="/explore"
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-3">
              {popularStocks.map((stock) => (
                <Link
                  key={stock.symbol}
                  to={`/stocks/${stock.symbol}`}
                  className="p-3 rounded-xl bg-slate-900/60 hover:bg-card-hover border border-border flex items-center justify-between transition-colors group block"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors">
                      {stock.symbol}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate max-w-[140px]">
                      {stock.name}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-mono font-medium text-white">
                      {formatINR(stock.price)}
                    </div>
                    <div
                      className={`text-[10px] font-mono ${
                        stock.change >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {stock.change >= 0 ? '+' : ''}
                      {stock.percentChange.toFixed(2)}%
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-border/80 text-center">
            <Link
              to="/explore"
              className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
            >
              Browse all 10+ blue-chip companies →
            </Link>
          </div>
        </div>
      </div>

      {/* Active Holdings Preview if user holds anything */}
      {holdingsList.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Your Active Holdings ({holdingsList.length})
            </h3>
            <Link
              to="/portfolio"
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
            >
              View Full Portfolio →
            </Link>
          </div>
          <StockTable
            stocks={allStocks.filter((s) => holdingsList.some((h) => h.symbol === s.symbol))}
            showWatchlistAction={false}
          />
        </section>
      )}
    </div>
  );
};
