import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Plus, Star } from 'lucide-react';
import { useTrading } from '../context/TradingContext';
import { stockService } from '../services/stockService';
import { StockTable } from '../components/stocks/StockTable';

export const WatchlistPage = () => {
  const { watchlist } = useTrading();
  const [allStocks, setAllStocks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStocks = async () => {
      try {
        const stocks = await stockService.getStocks();
        setAllStocks(stocks);
      } catch (err) {
        console.warn('Failed to load stocks for watchlist', err);
      } finally {
        setLoading(false);
      }
    };
    loadStocks();
  }, []);

  const watchlistStocks = useMemo(() => {
    return allStocks.filter((stock) =>
      watchlist.map((w) => w.toUpperCase()).includes(stock.symbol.toUpperCase())
    );
  }, [allStocks, watchlist]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h1 className="text-2xl font-bold text-white tracking-tight">Watchlist</h1>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              Saved in MongoDB
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Keep track of favorite stocks and monitor daily price trends.
          </p>
        </div>

        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add More Stocks</span>
        </Link>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400 text-xs">
          Loading watchlist...
        </div>
      ) : watchlistStocks.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-4">
            <Star className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-white mb-1">Your Watchlist is Empty</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mb-6">
            Click the star icon next to any stock in Explore or the Stock Details page to monitor it here.
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-all"
          >
            <Compass className="w-4 h-4" />
            <span>Explore Market Catalog</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-slate-400">
            Monitoring <span className="font-semibold text-white">{watchlistStocks.length}</span> stocks. Click the star icon on any row to remove.
          </div>
          <StockTable stocks={watchlistStocks} />
        </div>
      )}
    </div>
  );
};
