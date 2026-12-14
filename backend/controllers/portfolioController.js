import { storageHelper } from '../services/storageHelper.js';
import { Stock } from '../models/Stock.js';
import { DEFAULT_STOCKS } from '../services/alphaVantageService.js';

/**
 * @desc    Get user's portfolio summary and active holdings with valuations
 * @route   GET /api/portfolio
 * @access  Private (JWT protected)
 */
export const getPortfolio = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const user = await storageHelper.findUserById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Get all stocks for real-time valuation of holdings
    let dbStocks = [];
    if (storageHelper.isMongoConnected && storageHelper.isMongoConnected()) {
      try {
        dbStocks = await Stock.find();
      } catch (e) {
        dbStocks = [];
      }
    }

    const stockMap = new Map();
    DEFAULT_STOCKS.forEach((s) => stockMap.set(s.symbol, s));
    dbStocks.forEach((s) => stockMap.set(s.symbol, s));

    let totalInvested = 0;
    let currentHoldingsValue = 0;
    let todaysPnL = 0;

    const holdingsWithValuation = (user.holdings || []).map((holding) => {
      const stock = stockMap.get(holding.stockSymbol) || {
        price: holding.averageBuyPrice,
        change: 0,
        percentChange: 0,
      };

      const currentPrice = stock.price;
      const currentValue = Number((holding.quantity * currentPrice).toFixed(2));
      const invested = Number((holding.quantity * holding.averageBuyPrice).toFixed(2));
      const pnl = Number((currentValue - invested).toFixed(2));
      const pnlPercent = invested > 0 ? Number(((pnl / invested) * 100).toFixed(2)) : 0;
      const dayPnL = Number((holding.quantity * (stock.change || 0)).toFixed(2));

      totalInvested += invested;
      currentHoldingsValue += currentValue;
      todaysPnL += dayPnL;

      return {
        stockSymbol: holding.stockSymbol,
        stockName: holding.stockName,
        shares: holding.quantity,
        quantity: holding.quantity,
        averagePrice: holding.averageBuyPrice,
        averageBuyPrice: holding.averageBuyPrice,
        currentPrice,
        currentValue,
        totalInvested: invested,
        pnl,
        pnlPercent,
        dayChange: stock.change || 0,
        dayPercentChange: stock.percentChange || 0,
      };
    });

    const totalPortfolioValue = Number((user.virtualCash + currentHoldingsValue).toFixed(2));
    const totalPnL = Number((currentHoldingsValue - totalInvested).toFixed(2));
    const totalPnLPercent = totalInvested > 0 ? Number(((totalPnL / totalInvested) * 100).toFixed(2)) : 0;

    return res.json({
      success: true,
      cashBalance: user.virtualCash,
      virtualCash: user.virtualCash,
      totalInvested: Number(totalInvested.toFixed(2)),
      currentHoldingsValue: Number(currentHoldingsValue.toFixed(2)),
      totalPortfolioValue,
      totalPnL,
      totalPnLPercent,
      todaysPnL: Number(todaysPnL.toFixed(2)),
      holdings: holdingsWithValuation,
    });
  } catch (error) {
    console.error('Portfolio calculation error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to calculate portfolio valuations.',
    });
  }
};
