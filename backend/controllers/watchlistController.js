import { storageHelper } from '../services/storageHelper.js';
import { Stock } from '../models/Stock.js';
import { DEFAULT_STOCKS } from '../services/alphaVantageService.js';

/**
 * @desc    Get user's watchlist symbols and full stock details
 * @route   GET /api/watchlist
 * @access  Private (JWT protected)
 */
export const getWatchlist = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const symbols = await storageHelper.getWatchlist(userId);

    // Fetch stock documents for these symbols
    let dbStocks = [];
    if (storageHelper.isMongoConnected && storageHelper.isMongoConnected()) {
      try {
        dbStocks = await Stock.find({ symbol: { $in: symbols } });
      } catch (e) {
        dbStocks = [];
      }
    }

    const stockMap = new Map();
    DEFAULT_STOCKS.forEach((s) => stockMap.set(s.symbol, s));
    dbStocks.forEach((s) => stockMap.set(s.symbol, s));

    const stocks = symbols
      .map((sym) => stockMap.get(sym))
      .filter(Boolean);

    return res.json({
      success: true,
      count: symbols.length,
      symbols,
      stocks,
    });
  } catch (error) {
    console.error('Watchlist fetch error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve watchlist.',
    });
  }
};

/**
 * @desc    Add a stock symbol to watchlist
 * @route   POST /api/watchlist
 * @access  Private (JWT protected)
 */
export const addToWatchlist = async (req, res) => {
  try {
    const { symbol } = req.body;
    if (!symbol) {
      return res.status(400).json({ success: false, message: 'Stock symbol is required.' });
    }

    const userId = req.user._id || req.user.id;
    const symbols = await storageHelper.addToWatchlist(userId, symbol);

    return res.status(201).json({
      success: true,
      message: `Added ${symbol.toUpperCase()} to your watchlist.`,
      symbols,
    });
  } catch (error) {
    console.error('Add to watchlist error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to add stock to watchlist.',
    });
  }
};

/**
 * @desc    Remove a stock symbol from watchlist
 * @route   DELETE /api/watchlist/:symbol
 * @access  Private (JWT protected)
 */
export const removeFromWatchlist = async (req, res) => {
  try {
    const { symbol } = req.params;
    if (!symbol) {
      return res.status(400).json({ success: false, message: 'Stock symbol is required.' });
    }

    const userId = req.user._id || req.user.id;
    const symbols = await storageHelper.removeFromWatchlist(userId, symbol);

    return res.json({
      success: true,
      message: `Removed ${symbol.toUpperCase()} from your watchlist.`,
      symbols,
    });
  } catch (error) {
    console.error('Remove from watchlist error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to remove stock from watchlist.',
    });
  }
};
