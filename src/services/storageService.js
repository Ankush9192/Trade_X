/**
 * Storage Service to handle localStorage persistence
 */

const STORAGE_KEYS = {
  USER: 'tradex_user',
  CASH_BALANCE: 'tradex_cash_balance',
  HOLDINGS: 'tradex_holdings',
  TRANSACTIONS: 'tradex_transactions',
  WATCHLIST: 'tradex_watchlist',
};

export const INITIAL_CASH = 100000; // ₹1,00,000 virtual cash

export const storageService = {
  // User Authentication state
  getUser() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
  setUser(user) {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch (e) {
      console.error('Error saving user to localStorage', e);
    }
  },

  // Cash Balance
  getCashBalance() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CASH_BALANCE);
      return data !== null ? parseFloat(data) : INITIAL_CASH;
    } catch {
      return INITIAL_CASH;
    }
  },
  setCashBalance(cash) {
    try {
      localStorage.setItem(STORAGE_KEYS.CASH_BALANCE, cash.toString());
    } catch (e) {
      console.error('Error saving cash balance', e);
    }
  },

  // Portfolio Holdings: { [symbol]: { symbol, name, shares, averagePrice, totalInvested } }
  getHoldings() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.HOLDINGS);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  },
  setHoldings(holdings) {
    try {
      localStorage.setItem(STORAGE_KEYS.HOLDINGS, JSON.stringify(holdings));
    } catch (e) {
      console.error('Error saving holdings', e);
    }
  },

  // Transactions list
  getTransactions() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },
  setTransactions(transactions) {
    try {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    } catch (e) {
      console.error('Error saving transactions', e);
    }
  },

  // Watchlist: array of symbols
  getWatchlist() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.WATCHLIST);
      return data ? JSON.parse(data) : ['RELIANCE', 'TCS', 'HDFCBANK', 'BHARTIARTL'];
    } catch {
      return ['RELIANCE', 'TCS', 'HDFCBANK'];
    }
  },
  setWatchlist(watchlist) {
    try {
      localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(watchlist));
    } catch (e) {
      console.error('Error saving watchlist', e);
    }
  },

  // Reset virtual account back to initial ₹1,00,000
  resetAll() {
    try {
      localStorage.removeItem(STORAGE_KEYS.CASH_BALANCE);
      localStorage.removeItem(STORAGE_KEYS.HOLDINGS);
      localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
      localStorage.removeItem(STORAGE_KEYS.WATCHLIST);
    } catch (e) {
      console.error('Error resetting storage', e);
    }
  },
};
