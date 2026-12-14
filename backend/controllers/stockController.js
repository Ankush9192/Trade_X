import mongoose from 'mongoose';
import { Stock } from '../models/Stock.js';
import { getStockWithCache, DEFAULT_STOCKS } from '../services/alphaVantageService.js';
import {
  getCache,
  setCache,
  invalidateStockCache,
  STOCK_CACHE_TTL_SECONDS,
} from '../config/redis.js';
import logger from '../utils/logger.js';

/**
 * @desc    Get all stocks in the market catalog
 * @route   GET /api/stocks
 * @access  Public
 */
export const getAllStocks = async (req, res) => {
  const cacheKey = 'stocks:all';
  const forceRefresh = req.query.refresh === 'true';

  try {
    if (forceRefresh) {
      await invalidateStockCache();
    } else {
      const cachedResponse = await getCache(cacheKey);
      if (cachedResponse) {
        logger.info('Redis cache hit', { key: cacheKey });
        return res.json(cachedResponse);
      }
      logger.info('Redis cache miss', { key: cacheKey });
    }

    let stocks = [];
    if (mongoose.connection.readyState === 1) {
      try {
        stocks = await Stock.find().sort({ symbol: 1 });
      } catch (e) {
        stocks = [];
      }
    }

    // If MongoDB collection is empty or not yet connected, return default seeded stocks
    if (!stocks || stocks.length === 0) {
      stocks = DEFAULT_STOCKS;
    }

    const payload = {
      success: true,
      count: stocks.length,
      dataSource: 'Alpha Vantage (End-of-day market data)',
      stocks,
    };

    if (stocks.length > 0) {
      await setCache(cacheKey, payload, STOCK_CACHE_TTL_SECONDS);
    }

    return res.json(payload);
  } catch (error) {
    logger.error('Error fetching all stocks', { error: error.message });
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch stock catalog.',
    });
  }
};

/**
 * @desc    Get details for a specific stock (uses 24h cache & Alpha Vantage)
 * @route   GET /api/stocks/:symbol
 * @access  Public
 */
export const getStockDetails = async (req, res) => {
  try {
    const { symbol } = req.params;

    if (!symbol) {
      return res.status(400).json({
        success: false,
        message: 'Stock symbol is required.',
      });
    }

    const cleanSymbol = symbol.toUpperCase().trim();
    const cacheKey = `stocks:symbol:${cleanSymbol}`;
    const forceRefresh = req.query.refresh === 'true';

    if (forceRefresh) {
      await invalidateStockCache(cleanSymbol);
    } else {
      const cachedResponse = await getCache(cacheKey);
      if (cachedResponse) {
        logger.info('Redis cache hit', { key: cacheKey, symbol: cleanSymbol });
        return res.json(cachedResponse);
      }
      logger.info('Redis cache miss', { key: cacheKey, symbol: cleanSymbol });
    }

    const result = await getStockWithCache(symbol);

    if (!result.success) {
      return res.status(404).json({
        success: false,
        message: result.message,
      });
    }

    // If stock data was freshly refreshed from Alpha Vantage, invalidate listing cache
    if (result.cached === false) {
      await invalidateStockCache(cleanSymbol);
    }

    const payload = {
      success: true,
      cached: result.cached,
      notice: result.notice || null,
      stock: result.stock,
    };

    if (result.stock) {
      await setCache(cacheKey, payload, STOCK_CACHE_TTL_SECONDS);
    }

    return res.json(payload);
  } catch (error) {
    logger.error('Error fetching stock details', {
      symbol: req.params.symbol,
      error: error.message,
    });
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving stock details.',
    });
  }
};

/**
 * @desc    Search stocks by query string (symbol or name)
 * @route   GET /api/stocks/search?q=
 * @access  Public
 */
export const searchStocks = async (req, res) => {
  try {
    const query = req.query.q || '';
    const cleanQuery = query.trim();

    if (!cleanQuery) {
      let all = [];
      if (mongoose.connection.readyState === 1) {
        try {
          all = await Stock.find().limit(10);
        } catch (e) {
          all = [];
        }
      }
      if (!all || all.length === 0) {
        all = DEFAULT_STOCKS.slice(0, 10);
      }
      return res.json({ success: true, count: all.length, stocks: all });
    }

    const regex = new RegExp(cleanQuery, 'i');
    let results = [];
    if (mongoose.connection.readyState === 1) {
      try {
        results = await Stock.find({
          $or: [{ symbol: regex }, { name: regex }, { sector: regex }],
        });
      } catch (e) {
        results = [];
      }
    }

    if (!results || results.length === 0) {
      results = DEFAULT_STOCKS.filter(
        (s) => regex.test(s.symbol) || regex.test(s.name) || regex.test(s.sector)
      );
    }

    return res.json({
      success: true,
      count: results.length,
      stocks: results,
    });
  } catch (error) {
    logger.error('Error searching stocks', { error: error.message });
    return res.status(500).json({
      success: false,
      message: 'Failed to search stock catalog.',
    });
  }
};
