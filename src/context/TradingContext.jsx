import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const TradingContext = createContext();

export const TradingProvider = ({ children }) => {
  const { isAuthenticated, token } = useAuth();

  const [cashBalance, setCashBalance] = useState(100000);
  const [holdingsMap, setHoldingsMap] = useState({});
  const [holdingsList, setHoldingsList] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [watchlist, setWatchlist] = useState(['RELIANCE', 'TCS', 'HDFCBANK', 'AAPL']);
  const [portfolioStats, setPortfolioStats] = useState({
    totalPortfolioValue: 100000,
    totalInvested: 0,
    currentHoldingsValue: 0,
    totalPnL: 0,
    totalPnLPercent: 0,
    todaysPnL: 0,
  });

  const [notification, setNotification] = useState(null);
  const [isTrading, setIsTrading] = useState(false);

  // Toast notification helper
  const notify = (message, type = 'success') => {
    setNotification({
      id: Date.now(),
      message,
      type,
    });
  };

  const clearNotification = () => {
    setNotification(null);
  };

  /**
   * Fetch portfolio data from backend
   */
  const fetchPortfolio = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get('/portfolio');
      if (res.data && res.data.success) {
        const {
          cashBalance: cash,
          totalPortfolioValue,
          totalInvested,
          currentHoldingsValue,
          totalPnL,
          totalPnLPercent,
          todaysPnL,
          holdings: list,
        } = res.data;

        setCashBalance(cash);
        setHoldingsList(list || []);

        // Build symbol indexed map for instant lookup by components
        const map = {};
        (list || []).forEach((item) => {
          map[item.stockSymbol] = {
            symbol: item.stockSymbol,
            name: item.stockName,
            shares: item.shares || item.quantity,
            quantity: item.shares || item.quantity,
            averagePrice: item.averagePrice || item.averageBuyPrice,
            averageBuyPrice: item.averagePrice || item.averageBuyPrice,
            currentPrice: item.currentPrice,
            currentValue: item.currentValue,
            totalInvested: item.totalInvested,
            pnl: item.pnl,
            pnlPercent: item.pnlPercent,
          };
        });
        setHoldingsMap(map);

        setPortfolioStats({
          totalPortfolioValue,
          totalInvested,
          currentHoldingsValue,
          totalPnL,
          totalPnLPercent,
          todaysPnL,
        });
      }
    } catch (err) {
      console.warn('Failed to fetch portfolio from backend:', err.message);
    }
  }, [isAuthenticated]);

  /**
   * Fetch transaction history from backend
   */
  const fetchTransactions = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get('/trades/history');
      if (res.data && res.data.success) {
        // Map backend transaction shape to frontend table expectations
        const formatted = (res.data.transactions || []).map((t) => ({
          id: t._id || t.id,
          type: t.type,
          symbol: t.stockSymbol,
          name: t.stockName,
          quantity: t.quantity,
          price: t.price,
          total: t.totalAmount,
          date: t.createdAt,
          status: 'COMPLETED',
        }));
        setTransactions(formatted);
      }
    } catch (err) {
      console.warn('Failed to fetch transactions from backend:', err.message);
    }
  }, [isAuthenticated]);

  /**
   * Fetch watchlist from backend
   */
  const fetchWatchlist = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get('/watchlist');
      if (res.data && res.data.success) {
        setWatchlist(res.data.symbols || []);
      }
    } catch (err) {
      console.warn('Failed to fetch watchlist from backend:', err.message);
    }
  }, [isAuthenticated]);

  // Load backend data whenever authentication state changes
  useEffect(() => {
    if (isAuthenticated) {
      fetchPortfolio();
      fetchTransactions();
      fetchWatchlist();
    }
  }, [isAuthenticated, token, fetchPortfolio, fetchTransactions, fetchWatchlist]);

  /**
   * BUY STOCK — Executed on the backend
   */
  const buyStock = async ({ symbol, quantity }) => {
    const qty = parseInt(quantity, 10);
    if (!symbol || isNaN(qty) || qty <= 0) {
      notify('Please enter a valid whole quantity greater than 0', 'error');
      return { success: false, error: 'Invalid quantity' };
    }

    setIsTrading(true);
    try {
      const res = await api.post('/trades/buy', {
        symbol: symbol.toUpperCase(),
        quantity: qty,
      });

      if (res.data && res.data.success) {
        notify(res.data.message, 'success');
        // Refresh updated backend state
        await Promise.all([fetchPortfolio(), fetchTransactions()]);
        setIsTrading(false);
        return { success: true, transaction: res.data.transaction };
      }
      setIsTrading(false);
      return { success: false };
    } catch (err) {
      setIsTrading(false);
      const errMsg = err.response?.data?.message || err.message || 'Buy order failed';
      notify(errMsg, 'error');
      return { success: false, error: errMsg };
    }
  };

  /**
   * SELL STOCK — Executed on the backend
   */
  const sellStock = async ({ symbol, quantity }) => {
    const qty = parseInt(quantity, 10);
    if (!symbol || isNaN(qty) || qty <= 0) {
      notify('Please enter a valid whole quantity greater than 0', 'error');
      return { success: false, error: 'Invalid quantity' };
    }

    setIsTrading(true);
    try {
      const res = await api.post('/trades/sell', {
        symbol: symbol.toUpperCase(),
        quantity: qty,
      });

      if (res.data && res.data.success) {
        notify(res.data.message, 'success');
        // Refresh updated backend state
        await Promise.all([fetchPortfolio(), fetchTransactions()]);
        setIsTrading(false);
        return { success: true, transaction: res.data.transaction };
      }
      setIsTrading(false);
      return { success: false };
    } catch (err) {
      setIsTrading(false);
      const errMsg = err.response?.data?.message || err.message || 'Sell order failed';
      notify(errMsg, 'error');
      return { success: false, error: errMsg };
    }
  };

  /**
   * WATCHLIST ACTIONS — Saved on the backend
   */
  const toggleWatchlist = async (symbol) => {
    if (!symbol) return;
    const cleanSymbol = symbol.toUpperCase().trim();
    const inList = watchlist.includes(cleanSymbol);

    try {
      if (inList) {
        await api.delete(`/watchlist/${cleanSymbol}`);
        setWatchlist((prev) => prev.filter((s) => s !== cleanSymbol));
        notify(`Removed ${cleanSymbol} from Watchlist`, 'info');
      } else {
        await api.post('/watchlist', { symbol: cleanSymbol });
        setWatchlist((prev) => [...prev, cleanSymbol]);
        notify(`Added ${cleanSymbol} to Watchlist`, 'success');
      }
    } catch (err) {
      console.warn('Watchlist toggle error:', err.message);
      // Fallback local toggle
      setWatchlist((prev) =>
        inList ? prev.filter((s) => s !== cleanSymbol) : [...prev, cleanSymbol]
      );
      notify(inList ? `Removed ${cleanSymbol}` : `Added ${cleanSymbol}`, 'info');
    }
  };

  const isInWatchlist = (symbol) => {
    return !!symbol && watchlist.includes(symbol.toUpperCase().trim());
  };

  /**
   * Reset Account back to ₹1,00,000 for presentation demo
   */
  const resetAccount = async () => {
    setCashBalance(100000);
    setHoldingsMap({});
    setHoldingsList([]);
    setTransactions([]);
    setPortfolioStats({
      totalPortfolioValue: 100000,
      totalInvested: 0,
      currentHoldingsValue: 0,
      totalPnL: 0,
      totalPnLPercent: 0,
      todaysPnL: 0,
    });
    notify('Simulation reset to initial ₹1,00,000 state', 'info');
  };

  return (
    <TradingContext.Provider
      value={{
        cashBalance,
        holdings: holdingsMap,
        holdingsList,
        transactions,
        watchlist,
        notification,
        notify,
        clearNotification,
        buyStock,
        sellStock,
        toggleWatchlist,
        isInWatchlist,
        resetAccount,
        isTrading,
        fetchPortfolio,
        fetchTransactions,
        ...portfolioStats,
      }}
    >
      {children}
    </TradingContext.Provider>
  );
};

export const useTrading = () => {
  const context = useContext(TradingContext);
  if (!context) {
    throw new Error('useTrading must be used within a TradingProvider');
  }
  return context;
};
