import api from './api';
import { MOCK_STOCKS, MARKET_INDICES } from '../data/stocksData';

/**
 * Stock Service - Interacts with the Express Backend (/api/stocks)
 * The backend manages Alpha Vantage integration, rate limits (25 req/day), and 24h MongoDB caching.
 */
export const stockService = {
  /**
   * Fetch all stocks from backend
   */
  async getStocks() {
    try {
      const response = await api.get('/stocks');
      if (response.data && response.data.stocks) {
        return response.data.stocks;
      }
      return MOCK_STOCKS;
    } catch (error) {
      console.warn('Backend /api/stocks error, falling back to local dataset:', error.message);
      return MOCK_STOCKS;
    }
  },

  /**
   * Fetch single stock details by symbol from backend (24h cached with Alpha Vantage refresh)
   */
  async getStockBySymbol(symbol) {
    if (!symbol) return null;
    const cleanSymbol = symbol.toUpperCase().trim();

    try {
      const response = await api.get(`/stocks/${cleanSymbol}`);
      if (response.data && response.data.stock) {
        return response.data.stock;
      }
    } catch (error) {
      console.warn(`Backend /api/stocks/${cleanSymbol} error:`, error.message);
    }

    // Fallback to local stock data if server is unreachable
    const fallback = MOCK_STOCKS.find(
      (s) => s.symbol.toUpperCase() === cleanSymbol || s.id === symbol.toLowerCase()
    );
    return fallback ? { ...fallback } : null;
  },

  /**
   * Fetch market indices (NIFTY 50, SENSEX, NASDAQ)
   */
  async getMarketIndices() {
    return Promise.resolve([...MARKET_INDICES]);
  },

  /**
   * Search stocks by query via backend
   */
  async searchStocks(query = '') {
    const q = query.trim();
    if (!q) return this.getStocks();

    try {
      const response = await api.get(`/stocks/search?q=${encodeURIComponent(q)}`);
      if (response.data && response.data.stocks) {
        return response.data.stocks;
      }
    } catch (error) {
      console.warn('Search API error, searching locally:', error.message);
    }

    // Fallback local search
    const lower = q.toLowerCase();
    return MOCK_STOCKS.filter(
      (s) =>
        s.symbol.toLowerCase().includes(lower) ||
        s.name.toLowerCase().includes(lower) ||
        s.sector.toLowerCase().includes(lower)
    );
  },

  /**
   * Fetch popular stocks (e.g., top 4 by volume/market cap)
   */
  async getPopularStocks() {
    const stocks = await this.getStocks();
    return stocks.slice(0, 4);
  },
};
