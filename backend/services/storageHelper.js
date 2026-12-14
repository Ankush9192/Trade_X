import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Transaction } from '../models/Transaction.js';
import { Watchlist } from '../models/Watchlist.js';

// In-memory fallback stores (used only if MongoDB Atlas is disconnected)
const memUsers = [];
const memTransactions = [];
const memWatchlists = new Map();

export const isMongoConnected = () => mongoose.connection.readyState === 1;

export const storageHelper = {
  // Find user by email
  async findUserByEmail(email) {
    const cleanEmail = email.toLowerCase().trim();
    if (isMongoConnected()) {
      return await User.findOne({ email: cleanEmail });
    }
    return memUsers.find((u) => u.email === cleanEmail) || null;
  },

  // Find user by id
  async findUserById(id) {
    if (isMongoConnected()) {
      return await User.findById(id).select('-password');
    }
    const user = memUsers.find((u) => u._id.toString() === id.toString());
    if (!user) return null;
    const { password, ...safeUser } = user;
    return safeUser;
  },

  // Find full user by id with password (for auth checks)
  async findUserByIdWithPassword(id) {
    if (isMongoConnected()) {
      return await User.findById(id);
    }
    return memUsers.find((u) => u._id.toString() === id.toString()) || null;
  },

  // Create user
  async createUser({ name, email, password }) {
    if (isMongoConnected()) {
      return await User.create({
        name,
        email,
        password,
        virtualCash: 100000,
        holdings: [],
      });
    }

    const newUser = {
      _id: `mem_user_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name,
      email,
      password,
      role: 'user',
      virtualCash: 100000,
      holdings: [],
      createdAt: new Date(),
      save: async function () {
        return this;
      },
    };
    memUsers.push(newUser);
    return newUser;
  },

  // Save updated user
  async saveUser(user) {
    if (isMongoConnected() && typeof user.save === 'function') {
      return await user.save();
    }
    const idx = memUsers.findIndex((u) => u._id.toString() === user._id.toString());
    if (idx > -1) {
      memUsers[idx] = user;
    }
    return user;
  },

  // Create transaction
  async createTransaction({ user, stockSymbol, stockName, type, quantity, price, totalAmount }) {
    if (isMongoConnected()) {
      return await Transaction.create({
        user,
        stockSymbol,
        stockName,
        type,
        quantity,
        price,
        totalAmount,
      });
    }

    const newTx = {
      _id: `mem_tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      user,
      stockSymbol,
      stockName,
      type,
      quantity,
      price,
      totalAmount,
      createdAt: new Date(),
    };
    memTransactions.unshift(newTx);
    return newTx;
  },

  // Get transactions for user
  async getTransactionsByUser(userId, { skip = 0, limit = 50 } = {}) {
    if (isMongoConnected()) {
      const total = await Transaction.countDocuments({ user: userId });
      const transactions = await Transaction.find({ user: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
      return { total, transactions };
    }

    const userTxs = memTransactions.filter(
      (t) => t.user.toString() === userId.toString()
    );
    const paginated = userTxs.slice(skip, skip + limit);
    return { total: userTxs.length, transactions: paginated };
  },

  // Get watchlist symbols for user
  async getWatchlist(userId) {
    const defaultSymbols = ['RELIANCE', 'TCS', 'HDFCBANK', 'AAPL'];
    if (isMongoConnected()) {
      let wl = await Watchlist.findOne({ user: userId });
      if (!wl) {
        wl = await Watchlist.create({ user: userId, stockSymbols: defaultSymbols });
      }
      return wl.stockSymbols || [];
    }

    const key = userId.toString();
    if (!memWatchlists.has(key)) {
      memWatchlists.set(key, [...defaultSymbols]);
    }
    return memWatchlists.get(key);
  },

  // Add symbol to watchlist
  async addToWatchlist(userId, symbol) {
    const cleanSymbol = symbol.toUpperCase().trim();
    if (isMongoConnected()) {
      let wl = await Watchlist.findOne({ user: userId });
      if (!wl) {
        wl = await Watchlist.create({ user: userId, stockSymbols: [cleanSymbol] });
      } else if (!wl.stockSymbols.includes(cleanSymbol)) {
        wl.stockSymbols.push(cleanSymbol);
        await wl.save();
      }
      return wl.stockSymbols;
    }

    const key = userId.toString();
    const list = memWatchlists.get(key) || ['RELIANCE', 'TCS', 'HDFCBANK', 'AAPL'];
    if (!list.includes(cleanSymbol)) {
      list.push(cleanSymbol);
      memWatchlists.set(key, list);
    }
    return list;
  },

  // Remove symbol from watchlist
  async removeFromWatchlist(userId, symbol) {
    const cleanSymbol = symbol.toUpperCase().trim();
    if (isMongoConnected()) {
      let wl = await Watchlist.findOne({ user: userId });
      if (wl) {
        wl.stockSymbols = wl.stockSymbols.filter((s) => s !== cleanSymbol);
        await wl.save();
        return wl.stockSymbols;
      }
      return [];
    }

    const key = userId.toString();
    let list = memWatchlists.get(key) || [];
    list = list.filter((s) => s !== cleanSymbol);
    memWatchlists.set(key, list);
    return list;
  },
};
