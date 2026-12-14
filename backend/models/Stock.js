import mongoose from 'mongoose';

const stockSchema = new mongoose.Schema(
  {
    symbol: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    exchange: {
      type: String,
      default: 'NSE/BSE',
    },
    sector: {
      type: String,
      default: 'General',
    },
    price: {
      type: Number,
      required: true,
      min: [0, 'Price must be positive'],
    },
    change: {
      type: Number,
      default: 0,
    },
    percentChange: {
      type: Number,
      default: 0,
    },
    high52: Number,
    low52: Number,
    dayHigh: Number,
    dayLow: Number,
    volume: {
      type: String,
      default: 'N/A',
    },
    marketCap: {
      type: String,
      default: 'N/A',
    },
    peRatio: Number,
    description: {
      type: String,
      default: '',
    },
    history: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
    dataSource: {
      type: String,
      default: 'Alpha Vantage (End-of-day)',
    },
  },
  {
    timestamps: true,
  }
);

export const Stock = mongoose.model('Stock', stockSchema);
