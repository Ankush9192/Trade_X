import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Menu, RotateCcw, Wallet, TrendingUp, X, User } from 'lucide-react';
import { useTrading } from '../../context/TradingContext';
import { useAuth } from '../../context/AuthContext';
import { MOCK_STOCKS } from '../../data/stocksData';
import { formatINR } from '../../utils/formatters';

export const Header = ({ onOpenSidebar }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const { cashBalance, totalPortfolioValue, resetAccount } = useTrading();
  const { user } = useAuth();
  const navigate = useNavigate();
  const searchRef = useRef(null);

  // Filter stocks matching search input
  const searchResults = searchQuery.trim()
    ? MOCK_STOCKS.filter(
        (s) =>
          s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.name.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectStock = (symbol) => {
    setSearchQuery('');
    setShowDropdown(false);
    navigate(`/stocks/${symbol}`);
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#0B0F19]/90 backdrop-blur-md border-b border-border px-4 lg:px-8 flex items-center justify-between">
      {/* Left: Mobile hamburger & title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search Bar */}
        <div ref={searchRef} className="relative w-64 sm:w-80">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search stocks by name or ticker..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              className="w-full bg-surface border border-border focus:border-indigo-500 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder-slate-500 outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Search Dropdown */}
          {showDropdown && searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-border rounded-xl shadow-2xl overflow-hidden z-50">
              <div className="p-2 text-[10px] font-mono text-slate-400 uppercase tracking-wider bg-slate-950/50 border-b border-border">
                Matching Stocks
              </div>
              <div className="divide-y divide-border/60 max-h-60 overflow-y-auto">
                {searchResults.map((stock) => (
                  <div
                    key={stock.symbol}
                    onClick={() => handleSelectStock(stock.symbol)}
                    className="p-2.5 hover:bg-card-hover cursor-pointer flex items-center justify-between transition-colors"
                  >
                    <div>
                      <div className="text-xs font-semibold text-white">{stock.name}</div>
                      <div className="text-[10px] font-mono text-slate-400">{stock.symbol}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-mono font-medium text-slate-200">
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
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right side stats & actions */}
      <div className="flex items-center gap-3">
        {/* Data provider indicator */}
        <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-[11px] font-mono text-indigo-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Alpha Vantage (EOD)</span>
        </div>

        {/* Quick balance badge */}
        <div className="hidden sm:flex items-center gap-3 bg-surface border border-border px-3.5 py-1.5 rounded-xl">
          <div className="flex items-center gap-2">
            <Wallet className="w-3.5 h-3.5 text-emerald-400" />
            <div className="text-xs">
              <span className="text-slate-400 mr-1.5">Cash:</span>
              <span className="font-mono font-semibold text-emerald-400">
                {formatINR(cashBalance)}
              </span>
            </div>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-2">
            <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
            <div className="text-xs">
              <span className="text-slate-400 mr-1.5">Portfolio:</span>
              <span className="font-mono font-semibold text-white">
                {formatINR(totalPortfolioValue)}
              </span>
            </div>
          </div>
        </div>

        {/* User Pill */}
        {user && (
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-xs">
            <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[10px]">
              {user.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <span className="text-slate-200 font-medium truncate max-w-[120px]">{user.name}</span>
          </div>
        )}

        {/* Reset Demo Account button */}
        <button
          onClick={resetAccount}
          title="Reset Virtual Account back to ₹1,00,000"
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 rounded-xl transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">Reset ₹1L Cash</span>
        </button>
      </div>
    </header>
  );
};
