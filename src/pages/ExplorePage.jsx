import React, { useState, useEffect, useMemo } from 'react';
import { Search, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { stockService } from '../services/stockService';
import { StockTable } from '../components/stocks/StockTable';

export const ExplorePage = () => {
  const [stocks, setStocks] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedSector, setSelectedSector] = useState('ALL');
  const [sortBy, setSortBy] = useState('DEFAULT'); // 'DEFAULT' | 'PRICE_ASC' | 'PRICE_DESC' | 'CHANGE_DESC'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStocks = async () => {
      try {
        const data = await stockService.getStocks();
        setStocks(data);
      } catch (err) {
        console.error('Error fetching stocks', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStocks();
  }, []);

  const sectors = useMemo(() => {
    const list = ['ALL'];
    stocks.forEach((s) => {
      if (s.sector && !list.includes(s.sector)) {
        list.push(s.sector);
      }
    });
    return list;
  }, [stocks]);

  const filteredStocks = useMemo(() => {
    return stocks
      .filter((stock) => {
        const matchesSearch =
          stock.symbol.toLowerCase().includes(search.toLowerCase()) ||
          stock.name.toLowerCase().includes(search.toLowerCase());
        const matchesSector =
          selectedSector === 'ALL' || stock.sector === selectedSector;
        return matchesSearch && matchesSector;
      })
      .sort((a, b) => {
        if (sortBy === 'PRICE_DESC') return b.price - a.price;
        if (sortBy === 'PRICE_ASC') return a.price - b.price;
        if (sortBy === 'CHANGE_DESC') return b.percentChange - a.percentChange;
        return 0;
      });
  }, [stocks, search, selectedSector, sortBy]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h1 className="text-2xl font-bold text-white tracking-tight">Explore Stocks</h1>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              End-of-day market data • Alpha Vantage
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Browse Indian & US equities, analyze financial metrics, and execute virtual trades.
          </p>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-surface border border-border p-3.5 rounded-2xl">
        {/* Search Field */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by company name or stock ticker..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-border focus:border-indigo-500 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 outline-none transition-all"
          />
        </div>

        {/* Sector and Sort dropdowns */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <select
            value={selectedSector}
            onChange={(e) => setSelectedSector(e.target.value)}
            className="bg-slate-900 border border-border text-xs text-slate-300 rounded-xl px-3 py-2 outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="ALL">All Sectors</option>
            {sectors
              .filter((s) => s !== 'ALL')
              .map((sector) => (
                <option key={sector} value={sector}>
                  {sector}
                </option>
              ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-slate-900 border border-border text-xs text-slate-300 rounded-xl px-3 py-2 outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="DEFAULT">Sort By: Default</option>
            <option value="PRICE_DESC">Price: High to Low</option>
            <option value="PRICE_ASC">Price: Low to High</option>
            <option value="CHANGE_DESC">Top Gainers</option>
          </select>
        </div>
      </div>

      {/* Stocks Table */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm">
          Loading stock catalog...
        </div>
      ) : (
        <StockTable stocks={filteredStocks} />
      )}
    </div>
  );
};
