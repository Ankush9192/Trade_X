import { storageHelper } from '../services/storageHelper.js';
import { Stock } from '../models/Stock.js';
import { DEFAULT_STOCKS } from '../services/alphaVantageService.js';

/**
 * Helper to get the latest cached stock price and details
 */
const getStockPrice = async (symbol) => {
  const cleanSymbol = symbol.toUpperCase().trim();
  let stock = null;
  if (storageHelper.isMongoConnected && storageHelper.isMongoConnected()) {
    try {
      stock = await Stock.findOne({ symbol: cleanSymbol });
    } catch (e) {
      stock = null;
    }
  }
  if (!stock) {
    stock = DEFAULT_STOCKS.find((s) => s.symbol === cleanSymbol);
  }
  return stock;
};

/**
 * @desc    Execute a virtual BUY order
 * @route   POST /api/trades/buy
 * @access  Private (JWT protected)
 */
export const buyStock = async (req, res) => {
  try {
    const { symbol, quantity } = req.body;

    // 1. Validate inputs
    if (!symbol || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide stock symbol and quantity.',
      });
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive whole number greater than 0.',
      });
    }

    // 2. Get latest stock price from DB cache
    const stock = await getStockPrice(symbol);
    if (!stock) {
      return res.status(404).json({
        success: false,
        message: `Stock ${symbol.toUpperCase()} not found in market catalog.`,
      });
    }

    const currentPrice = stock.price;
    const totalCost = Number((currentPrice * qty).toFixed(2));

    // 3. Check user's available virtual cash
    const userId = req.user._id || req.user.id;
    const user = await storageHelper.findUserByIdWithPassword(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.virtualCash < totalCost) {
      const shortfall = (totalCost - user.virtualCash).toFixed(2);
      return res.status(400).json({
        success: false,
        message: `Insufficient virtual cash. Order costs ₹${totalCost.toLocaleString('en-IN')}, you need ₹${parseFloat(shortfall).toLocaleString('en-IN')} more.`,
      });
    }

    // 4. Deduct cash from user
    user.virtualCash = Number((user.virtualCash - totalCost).toFixed(2));

    // 5. Update or add stock holding
    const cleanSymbol = symbol.toUpperCase().trim();
    if (!user.holdings) user.holdings = [];

    const existingHoldingIndex = user.holdings.findIndex(
      (h) => h.stockSymbol === cleanSymbol
    );

    if (existingHoldingIndex > -1) {
      // Calculate weighted average buying price
      const existing = user.holdings[existingHoldingIndex];
      const previousTotal = existing.quantity * existing.averageBuyPrice;
      const newTotalShares = existing.quantity + qty;
      const newAveragePrice = Number(((previousTotal + totalCost) / newTotalShares).toFixed(2));

      existing.quantity = newTotalShares;
      existing.averageBuyPrice = newAveragePrice;
    } else {
      user.holdings.push({
        stockSymbol: cleanSymbol,
        stockName: stock.name,
        quantity: qty,
        averageBuyPrice: currentPrice,
      });
    }

    // Save updated user
    await storageHelper.saveUser(user);

    // 6. Record transaction audit entry
    const transaction = await storageHelper.createTransaction({
      user: user._id,
      stockSymbol: cleanSymbol,
      stockName: stock.name,
      type: 'BUY',
      quantity: qty,
      price: currentPrice,
      totalAmount: totalCost,
    });

    return res.status(201).json({
      success: true,
      message: `Successfully bought ${qty} share(s) of ${cleanSymbol} for ₹${totalCost.toLocaleString('en-IN')}.`,
      virtualCash: user.virtualCash,
      holdings: user.holdings,
      transaction,
    });
  } catch (error) {
    console.error('Buy order error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error while executing buy order.',
    });
  }
};

/**
 * @desc    Execute a virtual SELL order
 * @route   POST /api/trades/sell
 * @access  Private (JWT protected)
 */
export const sellStock = async (req, res) => {
  try {
    const { symbol, quantity } = req.body;

    // 1. Validate inputs
    if (!symbol || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide stock symbol and quantity.',
      });
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive whole number greater than 0.',
      });
    }

    const cleanSymbol = symbol.toUpperCase().trim();

    // 2. Check user's available shares
    const userId = req.user._id || req.user.id;
    const user = await storageHelper.findUserByIdWithPassword(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (!user.holdings) user.holdings = [];

    const existingHoldingIndex = user.holdings.findIndex(
      (h) => h.stockSymbol === cleanSymbol
    );

    if (existingHoldingIndex === -1 || user.holdings[existingHoldingIndex].quantity < qty) {
      const owned = existingHoldingIndex > -1 ? user.holdings[existingHoldingIndex].quantity : 0;
      return res.status(400).json({
        success: false,
        message: `Cannot sell ${qty} share(s). You currently hold ${owned} share(s) of ${cleanSymbol}.`,
      });
    }

    // 3. Get current stock price
    const stock = await getStockPrice(cleanSymbol);
    const currentPrice = stock ? stock.price : user.holdings[existingHoldingIndex].averageBuyPrice;
    const saleTotal = Number((currentPrice * qty).toFixed(2));

    // 4. Credit money back to user's virtual cash
    user.virtualCash = Number((user.virtualCash + saleTotal).toFixed(2));

    // 5. Update holdings
    const holding = user.holdings[existingHoldingIndex];
    holding.quantity -= qty;

    // If zero shares remain, remove from holdings array
    if (holding.quantity <= 0) {
      user.holdings.splice(existingHoldingIndex, 1);
    }

    await storageHelper.saveUser(user);

    // 6. Record transaction audit entry
    const transaction = await storageHelper.createTransaction({
      user: user._id,
      stockSymbol: cleanSymbol,
      stockName: stock ? stock.name : cleanSymbol,
      type: 'SELL',
      quantity: qty,
      price: currentPrice,
      totalAmount: saleTotal,
    });

    return res.json({
      success: true,
      message: `Successfully sold ${qty} share(s) of ${cleanSymbol} for ₹${saleTotal.toLocaleString('en-IN')}.`,
      virtualCash: user.virtualCash,
      holdings: user.holdings,
      transaction,
    });
  } catch (error) {
    console.error('Sell order error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error while executing sell order.',
    });
  }
};

/**
 * @desc    Get transaction history for the logged-in user
 * @route   GET /api/trades/history
 * @access  Private (JWT protected)
 */
export const getTradeHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 50;
    const skip = (page - 1) * limit;

    const userId = req.user._id || req.user.id;
    const { total, transactions } = await storageHelper.getTransactionsByUser(userId, { skip, limit });

    return res.json({
      success: true,
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
      transactions,
    });
  } catch (error) {
    console.error('Fetch transaction history error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve transaction history.',
    });
  }
};
