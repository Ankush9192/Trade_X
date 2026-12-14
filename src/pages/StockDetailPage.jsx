import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Star } from 'lucide-react';
import { stockService } from '../services/stockService';
import { useTrading } from '../context/TradingContext';
import { PriceChart } from '../components/charts/PriceChart';
import { BuySellPanel } from '../components/stocks/BuySellPanel';
import { Badge } from '../components/common/Badge';
import { formatINR, formatDate } from '../utils/formatters';

export const StockDetailPage = () => {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const [stock, setStock] = useState(null);
  const [loading, setLoading] = useState(true);
  const { isInWatchlist, toggleWatchlist, holdings } = useTrading();

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const data = await stockService.getStockBySymbol(symbol);
        setStock(data);
      } catch (err) {
        console.error('Error fetching stock detail', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [symbol]);

  if (loading) {
    return (
      <div className="p-16 text-center text-slate-400 text-sm">
        Loading details for {symbol}...
      </div>
    );
  }

  if (!stock) {
    return (
      <div className="p-16 text-center bg-surface border border-border rounded-2xl">
        <h2 className="text-lg font-bold text-white mb-2">Stock Not Found</h2>
        <p className="text-xs text-slate-400 mb-6">
          The requested ticker "{symbol}" could not be located in the catalog.
        </p>
        <Link
          to="/explore"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
        >
          Return to Explore
        </Link>
      </div>
    );
  }

  const isFav = isInWatchlist(stock.symbol);
  const isPositive = stock.change >= 0;
  const currentHolding = holdings[stock.symbol];

  return (
    <div className="space-y-6">
      {/* Back button and quick navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={() => toggleWatchlist(stock.symbol)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
            isFav
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              : 'bg-slate-850 border-border text-slate-400 hover:text-slate-200'
          }`}
        >
          <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400' : ''}`} />
          <span>{isFav ? 'In Watchlist' : 'Add to Watchlist'}</span>
        </button>
      </div>

      {/* Stock Header Card */}
      <div className="bg-surface rounded-2xl border border-border p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                {stock.exchange || 'NSE/BSE'}: {stock.symbol}
              </span>
              <span className="text-xs font-mono text-slate-500">•</span>
              <span className="text-xs text-slate-400">{stock.sector}</span>
              <span className="text-xs font-mono text-slate-500">•</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                End-of-day market data • Alpha Vantage
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {stock.name}
            </h1>
          </div>

          <div className="flex flex-col md:items-end">
            <div className="text-3xl font-extrabold font-mono text-white tracking-tight">
              {formatINR(stock.price)}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span
                className={`text-sm font-mono font-semibold ${
                  isPositive ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {isPositive ? '+' : ''}
                {formatINR(stock.change)}
              </span>
              <Badge value={stock.percentChange} size="sm" />
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-1">
              Last Updated: {formatDate(stock.lastUpdated || new Date())}
            </div>
          </div>
        </div>

        {/* Owned shares alert banner if user holds stock */}
        {currentHolding && (
          <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-xs bg-slate-900/50 p-3 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-emerald-400 font-semibold">Your Position:</span>
              <span className="font-mono text-white">{currentHolding.shares} shares</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">
                Avg Cost: {formatINR(currentHolding.averagePrice)}
              </span>
            </div>
            <div className="font-mono font-medium text-slate-300">
              Value: {formatINR(currentHolding.shares * stock.price)}
            </div>
          </div>
        )}
      </div>

      {/* Main Grid: Chart & Buy/Sell Order Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 cols: Interactive Price Chart & Key Statistics */}
        <div className="lg:col-span-2 space-y-6">
          {/* Price Chart Card */}
          <div className="bg-surface rounded-2xl border border-border p-5">
            <h3 className="text-sm font-semibold text-white mb-3">Historical Price Chart</h3>
            <PriceChart history={stock.history} height={300} showRangeSelector={true} />
          </div>

          {/* Key Statistics Grid */}
          <div className="bg-surface rounded-2xl border border-border p-5 space-y-4">
            <h3 className="text-sm font-semibold text-white">Fundamentals & Statistics</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-900/60 p-3 rounded-xl border border-border/80">
                <div className="text-[11px] text-slate-400 mb-0.5">24h Day High</div>
                <div className="font-mono text-sm font-bold text-white">
                  {formatINR(stock.dayHigh)}
                </div>
              </div>

              <div className="bg-slate-900/60 p-3 rounded-xl border border-border/80">
                <div className="text-[11px] text-slate-400 mb-0.5">24h Day Low</div>
                <div className="font-mono text-sm font-bold text-white">
                  {formatINR(stock.dayLow)}
                </div>
              </div>

              <div className="bg-slate-900/60 p-3 rounded-xl border border-border/80">
                <div className="text-[11px] text-slate-400 mb-0.5">52-Week High</div>
                <div className="font-mono text-sm font-bold text-slate-200">
                  {formatINR(stock.high52)}
                </div>
              </div>

              <div className="bg-slate-900/60 p-3 rounded-xl border border-border/80">
                <div className="text-[11px] text-slate-400 mb-0.5">52-Week Low</div>
                <div className="font-mono text-sm font-bold text-slate-200">
                  {formatINR(stock.low52)}
                </div>
              </div>

              <div className="bg-slate-900/60 p-3 rounded-xl border border-border/80">
                <div className="text-[11px] text-slate-400 mb-0.5">Market Cap</div>
                <div className="font-mono text-sm font-bold text-slate-200">
                  {stock.marketCap}
                </div>
              </div>

              <div className="bg-slate-900/60 p-3 rounded-xl border border-border/80">
                <div className="text-[11px] text-slate-400 mb-0.5">P/E Ratio</div>
                <div className="font-mono text-sm font-bold text-slate-200">
                  {stock.peRatio}
                </div>
              </div>

              <div className="bg-slate-900/60 p-3 rounded-xl border border-border/80">
                <div className="text-[11px] text-slate-400 mb-0.5">Daily Volume</div>
                <div className="font-mono text-sm font-bold text-slate-200">
                  {stock.volume}
                </div>
              </div>

              <div className="bg-slate-900/60 p-3 rounded-xl border border-border/80">
                <div className="text-[11px] text-slate-400 mb-0.5">Exchange</div>
                <div className="font-mono text-sm font-bold text-indigo-400">
                  NSE / BSE
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="pt-2 text-xs text-slate-400 leading-relaxed">
              <span className="font-semibold text-slate-300">About {stock.name}: </span>
              {stock.description}
            </div>
          </div>
        </div>

        {/* Right 1 col: Buy/Sell Execution Panel */}
        <div>
          <BuySellPanel stock={stock} />
        </div>
      </div>
    </div>
  );
};
