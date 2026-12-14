import axios from 'axios';
import mongoose from 'mongoose';
import { Stock } from '../models/Stock.js';

// 24 hours cache expiration in milliseconds (86,400,000 ms)
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000;

// Curated list of Indian and US stocks for the college demo
export const DEFAULT_STOCKS = [
  // Indian Equities (NSE/BSE)
  {
    symbol: 'RELIANCE',
    name: 'Reliance Industries Ltd.',
    exchange: 'NSE/BSE',
    sector: 'Energy & Conglomerate',
    price: 2984.50,
    change: 38.20,
    percentChange: 1.30,
    high52: 3217.90,
    low52: 2220.30,
    dayHigh: 2995.00,
    dayLow: 2942.10,
    volume: '5.4M',
    marketCap: '₹20.19 Lakh Cr',
    peRatio: 28.4,
    description: 'Reliance Industries is an Indian multinational conglomerate engaged in energy, petrochemicals, retail, and telecommunications.',
    history: {
      '1D': [
        { time: '09:15', price: 2946.30 },
        { time: '11:45', price: 2951.20 },
        { time: '13:00', price: 2972.50 },
        { time: '15:30', price: 2984.50 },
      ],
      '1W': [
        { time: 'Mon', price: 2910.00 },
        { time: 'Wed', price: 2915.00 },
        { time: 'Fri', price: 2984.50 },
      ],
      '1M': [
        { time: 'W1', price: 2870.00 },
        { time: 'W2', price: 2910.00 },
        { time: 'W4', price: 2984.50 },
      ],
      '1Y': [
        { time: 'Nov', price: 2340.00 },
        { time: 'Mar', price: 2600.00 },
        { time: 'Jul', price: 3100.00 },
        { time: 'Oct', price: 2984.50 },
      ],
    },
    lastUpdated: new Date(),
    dataSource: 'Alpha Vantage (End-of-day)',
  },
  {
    symbol: 'TCS',
    name: 'Tata Consultancy Services',
    exchange: 'NSE/BSE',
    sector: 'Information Technology',
    price: 4125.80,
    change: -28.60,
    percentChange: -0.69,
    high52: 4585.90,
    low52: 3313.00,
    dayHigh: 4160.00,
    dayLow: 4110.20,
    volume: '2.1M',
    marketCap: '₹14.92 Lakh Cr',
    peRatio: 31.2,
    description: 'Tata Consultancy Services is an Indian multinational information technology services and consulting company.',
    history: {
      '1D': [
        { time: '09:15', price: 4154.40 },
        { time: '11:45', price: 4148.50 },
        { time: '15:30', price: 4125.80 },
      ],
      '1W': [
        { time: 'Mon', price: 4210.00 },
        { time: 'Wed', price: 4192.00 },
        { time: 'Fri', price: 4125.80 },
      ],
      '1M': [
        { time: 'W1', price: 4260.00 },
        { time: 'W4', price: 4125.80 },
      ],
      '1Y': [
        { time: 'Nov', price: 3500.00 },
        { time: 'Jul', price: 4300.00 },
        { time: 'Oct', price: 4125.80 },
      ],
    },
    lastUpdated: new Date(),
    dataSource: 'Alpha Vantage (End-of-day)',
  },
  {
    symbol: 'INFY',
    name: 'Infosys Limited',
    exchange: 'NSE/BSE',
    sector: 'Information Technology',
    price: 1868.20,
    change: 14.50,
    percentChange: 0.78,
    high52: 1975.00,
    low52: 1358.35,
    dayHigh: 1880.00,
    dayLow: 1850.10,
    volume: '4.8M',
    marketCap: '₹7.76 Lakh Cr',
    peRatio: 29.8,
    description: 'Infosys is a global leader in next-generation digital services and IT consulting.',
    history: {
      '1D': [
        { time: '09:15', price: 1853.70 },
        { time: '13:00', price: 1872.00 },
        { time: '15:30', price: 1868.20 },
      ],
      '1W': [
        { time: 'Mon', price: 1830.00 },
        { time: 'Fri', price: 1868.20 },
      ],
      '1M': [
        { time: 'W1', price: 1780.00 },
        { time: 'W4', price: 1868.20 },
      ],
      '1Y': [
        { time: 'Nov', price: 1400.00 },
        { time: 'Oct', price: 1868.20 },
      ],
    },
    lastUpdated: new Date(),
    dataSource: 'Alpha Vantage (End-of-day)',
  },
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Ltd.',
    exchange: 'NSE/BSE',
    sector: 'Banking & Finance',
    price: 1742.60,
    change: 22.40,
    percentChange: 1.30,
    high52: 1794.00,
    low52: 1363.55,
    dayHigh: 1750.00,
    dayLow: 1718.50,
    volume: '8.9M',
    marketCap: '₹13.25 Lakh Cr',
    peRatio: 19.5,
    description: 'HDFC Bank is India’s largest private sector bank by assets and market capitalization.',
    history: {
      '1D': [
        { time: '09:15', price: 1720.20 },
        { time: '15:30', price: 1742.60 },
      ],
      '1W': [
        { time: 'Mon', price: 1690.00 },
        { time: 'Fri', price: 1742.60 },
      ],
      '1M': [
        { time: 'W1', price: 1660.00 },
        { time: 'W4', price: 1742.60 },
      ],
      '1Y': [
        { time: 'Nov', price: 1510.00 },
        { time: 'Oct', price: 1742.60 },
      ],
    },
    lastUpdated: new Date(),
    dataSource: 'Alpha Vantage (End-of-day)',
  },
  {
    symbol: 'ICICIBANK',
    name: 'ICICI Bank Ltd.',
    exchange: 'NSE/BSE',
    sector: 'Banking & Finance',
    price: 1264.30,
    change: 9.80,
    percentChange: 0.78,
    high52: 1335.00,
    low52: 915.00,
    dayHigh: 1272.00,
    dayLow: 1252.00,
    volume: '7.2M',
    marketCap: '₹8.89 Lakh Cr',
    peRatio: 18.2,
    description: 'ICICI Bank is a leading Indian multinational bank and financial services company.',
    history: {
      '1D': [{ time: '09:15', price: 1254.50 }, { time: '15:30', price: 1264.30 }],
      '1W': [{ time: 'Mon', price: 1240.00 }, { time: 'Fri', price: 1264.30 }],
      '1M': [{ time: 'W1', price: 1210.00 }, { time: 'W4', price: 1264.30 }],
      '1Y': [{ time: 'Nov', price: 940.00 }, { time: 'Oct', price: 1264.30 }],
    },
    lastUpdated: new Date(),
    dataSource: 'Alpha Vantage (End-of-day)',
  },
  {
    symbol: 'TATAMOTORS',
    name: 'Tata Motors Ltd.',
    exchange: 'NSE/BSE',
    sector: 'Automobile',
    price: 885.70,
    change: -11.50,
    percentChange: -1.28,
    high52: 1179.00,
    low52: 630.00,
    dayHigh: 898.00,
    dayLow: 881.00,
    volume: '9.7M',
    marketCap: '₹3.26 Lakh Cr',
    peRatio: 9.8,
    description: 'Tata Motors is a leading global automobile manufacturer producing commercial, passenger, and electric vehicles.',
    history: {
      '1D': [{ time: '09:15', price: 897.20 }, { time: '15:30', price: 885.70 }],
      '1W': [{ time: 'Mon', price: 920.00 }, { time: 'Fri', price: 885.70 }],
      '1M': [{ time: 'W1', price: 960.00 }, { time: 'W4', price: 885.70 }],
      '1Y': [{ time: 'Nov', price: 650.00 }, { time: 'Oct', price: 885.70 }],
    },
    lastUpdated: new Date(),
    dataSource: 'Alpha Vantage (End-of-day)',
  },
  // US Equities
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    exchange: 'NASDAQ',
    sector: 'Technology & Hardware',
    price: 18950.00, // Converted to INR for unified virtual trading
    change: 185.00,
    percentChange: 0.98,
    high52: 19800.00,
    low52: 14200.00,
    dayHigh: 19020.00,
    dayLow: 18760.00,
    volume: '54.2M',
    marketCap: '₹280 Lakh Cr ($3.4T)',
    peRatio: 33.5,
    description: 'Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories.',
    history: {
      '1D': [{ time: '09:30', price: 18760 }, { time: '16:00', price: 18950 }],
      '1W': [{ time: 'Mon', price: 18500 }, { time: 'Fri', price: 18950 }],
      '1M': [{ time: 'W1', price: 18100 }, { time: 'W4', price: 18950 }],
      '1Y': [{ time: 'Nov', price: 15400 }, { time: 'Oct', price: 18950 }],
    },
    lastUpdated: new Date(),
    dataSource: 'Alpha Vantage (End-of-day)',
  },
  {
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    exchange: 'NASDAQ',
    sector: 'Software & Cloud',
    price: 35400.00,
    change: 280.00,
    percentChange: 0.80,
    high52: 38500.00,
    low52: 27800.00,
    dayHigh: 35650.00,
    dayLow: 35120.00,
    volume: '22.8M',
    marketCap: '₹262 Lakh Cr ($3.1T)',
    peRatio: 35.8,
    description: 'Microsoft Corporation is a global technology company known for Windows, Office, Azure cloud services, and AI systems.',
    history: {
      '1D': [{ time: '09:30', price: 35120 }, { time: '16:00', price: 35400 }],
      '1W': [{ time: 'Mon', price: 34900 }, { time: 'Fri', price: 35400 }],
      '1M': [{ time: 'W1', price: 34200 }, { time: 'W4', price: 35400 }],
      '1Y': [{ time: 'Nov', price: 29000 }, { time: 'Oct', price: 35400 }],
    },
    lastUpdated: new Date(),
    dataSource: 'Alpha Vantage (End-of-day)',
  },
  {
    symbol: 'GOOGL',
    name: 'Alphabet Inc. (Google)',
    exchange: 'NASDAQ',
    sector: 'Internet & Search',
    price: 14250.00,
    change: -95.00,
    percentChange: -0.66,
    high52: 16100.00,
    low52: 10800.00,
    dayHigh: 14420.00,
    dayLow: 14190.00,
    volume: '28.1M',
    marketCap: '₹178 Lakh Cr ($2.1T)',
    peRatio: 24.2,
    description: 'Alphabet Inc. is the parent company of Google, YouTube, Android, Chrome, and Cloud platform solutions.',
    history: {
      '1D': [{ time: '09:30', price: 14350 }, { time: '16:00', price: 14250 }],
      '1W': [{ time: 'Mon', price: 14480 }, { time: 'Fri', price: 14250 }],
      '1M': [{ time: 'W1', price: 13900 }, { time: 'W4', price: 14250 }],
      '1Y': [{ time: 'Nov', price: 11000 }, { time: 'Oct', price: 14250 }],
    },
    lastUpdated: new Date(),
    dataSource: 'Alpha Vantage (End-of-day)',
  },
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    exchange: 'NASDAQ',
    sector: 'Semiconductors & AI',
    price: 11600.00,
    change: 320.00,
    percentChange: 2.84,
    high52: 12400.00,
    low52: 4100.00,
    dayHigh: 11750.00,
    dayLow: 11350.00,
    volume: '68.4M',
    marketCap: '₹285 Lakh Cr ($3.4T)',
    peRatio: 58.4,
    description: 'NVIDIA Corporation is the pioneer of GPU-accelerated computing and the market leader in generative AI hardware chips.',
    history: {
      '1D': [{ time: '09:30', price: 11280 }, { time: '16:00', price: 11600 }],
      '1W': [{ time: 'Mon', price: 11050 }, { time: 'Fri', price: 11600 }],
      '1M': [{ time: 'W1', price: 10400 }, { time: 'W4', price: 11600 }],
      '1Y': [{ time: 'Nov', price: 4200 }, { time: 'Oct', price: 11600 }],
    },
    lastUpdated: new Date(),
    dataSource: 'Alpha Vantage (End-of-day)',
  },
];

/**
 * Seed initial cache records in MongoDB if collection is empty
 */
export const seedInitialStockCache = async () => {
  try {
    const count = await Stock.countDocuments();
    if (count === 0) {
      console.log('🌱 [TradeX StockService] Seeding initial stock cache in MongoDB...');
      await Stock.insertMany(DEFAULT_STOCKS);
      console.log(`✅ [TradeX StockService] Seeded ${DEFAULT_STOCKS.length} stock records.`);
    }
  } catch (error) {
    console.warn('⚠️ [TradeX StockService] Initial stock seed notice:', error.message);
  }
};

/**
 * Fetch End-of-Day quote from Alpha Vantage API
 * Uses function=GLOBAL_QUOTE
 */
export const fetchFromAlphaVantage = async (symbol) => {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;

  if (!apiKey || apiKey === 'demo' || apiKey === 'your_alpha_vantage_api_key_here') {
    return {
      success: false,
      isDemoKey: true,
      message: 'Alpha Vantage API key is not configured or using demo placeholder in backend/.env',
    };
  }

  // Determine query symbol (Alpha Vantage format)
  // For Indian BSE stocks, Alpha Vantage uses .BSE suffix
  const isIndian = ['RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ICICIBANK', 'SBIN', 'TATAMOTORS'].includes(symbol.toUpperCase());
  const querySymbol = isIndian && !symbol.includes('.') ? `${symbol.toUpperCase()}.BSE` : symbol.toUpperCase();

  try {
    const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${querySymbol}&apikey=${apiKey}`;
    const response = await axios.get(url, { timeout: 8000 });
    const data = response.data;

    // Check for rate limit note
    if (data.Note || data.Information) {
      const notice = data.Note || data.Information;
      console.warn(`⚠️ [Alpha Vantage] Rate limit or notice for ${querySymbol}:`, notice);
      return {
        success: false,
        rateLimited: true,
        message: 'Alpha Vantage daily free rate limit reached (25 requests/day).',
      };
    }

    const quote = data['Global Quote'];
    if (!quote || !quote['05. price']) {
      return {
        success: false,
        message: `No market quote returned by Alpha Vantage for symbol: ${querySymbol}`,
      };
    }

    const price = parseFloat(quote['05. price']);
    const change = parseFloat(quote['09. change'] || 0);
    const percentChange = parseFloat((quote['10. change percent'] || '0').replace('%', ''));
    const volume = quote['06. volume'] || 'N/A';
    const dayHigh = parseFloat(quote['03. high'] || price);
    const dayLow = parseFloat(quote['04. low'] || price);

    return {
      success: true,
      data: {
        price,
        change,
        percentChange,
        volume,
        dayHigh,
        dayLow,
        lastUpdated: new Date(),
        dataSource: 'Alpha Vantage (End-of-day)',
      },
    };
  } catch (error) {
    console.error(`❌ [Alpha Vantage] HTTP Error for ${symbol}:`, error.message);
    return {
      success: false,
      message: `Failed to connect to Alpha Vantage: ${error.message}`,
    };
  }
};

/**
 * Get stock data with 24-hour MongoDB caching
 * - Checks MongoDB cache first.
 * - If cache is fresh (< 24h), returns cached data.
 * - If cache is stale or missing, attempts Alpha Vantage fetch.
 * - If Alpha Vantage limit is reached, falls back to cache safely.
 */
export const getStockWithCache = async (symbol) => {
  const cleanSymbol = symbol.toUpperCase().trim();

  // 1. Look up in MongoDB cache if connected
  let cachedStock = null;
  if (mongoose.connection.readyState === 1) {
    try {
      cachedStock = await Stock.findOne({ symbol: cleanSymbol });
    } catch (err) {
      cachedStock = null;
    }
  }

  // Fallback to default list if not in DB yet
  if (!cachedStock) {
    const defaultData = DEFAULT_STOCKS.find((s) => s.symbol === cleanSymbol);
    if (defaultData) {
      if (mongoose.connection.readyState === 1) {
        try {
          cachedStock = await Stock.create(defaultData);
        } catch (err) {
          cachedStock = defaultData;
        }
      } else {
        cachedStock = defaultData;
      }
    }
  }

  // If we have cached stock, check age
  if (cachedStock && cachedStock.lastUpdated) {
    const cacheAge = Date.now() - new Date(cachedStock.lastUpdated).getTime();
    if (cacheAge < CACHE_DURATION_MS) {
      // Cache is fresh within 24 hours
      return {
        success: true,
        stock: cachedStock,
        cached: true,
        cacheAgeHours: Math.round(cacheAge / (1000 * 60 * 60)),
      };
    }
  }

  // 2. Cache is older than 24 hours or missing -> attempt Alpha Vantage refresh
  const avResult = await fetchFromAlphaVantage(cleanSymbol);

  if (avResult.success && avResult.data) {
    // Update MongoDB cache with fresh End-of-Day prices
    if (cachedStock && cachedStock._id) {
      cachedStock.price = avResult.data.price;
      cachedStock.change = avResult.data.change;
      cachedStock.percentChange = avResult.data.percentChange;
      cachedStock.dayHigh = avResult.data.dayHigh;
      cachedStock.dayLow = avResult.data.dayLow;
      cachedStock.volume = avResult.data.volume;
      cachedStock.lastUpdated = avResult.data.lastUpdated;
      cachedStock.dataSource = 'Alpha Vantage (End-of-day)';
      await cachedStock.save();
    }
    return {
      success: true,
      stock: cachedStock,
      cached: false,
    };
  }

  // 3. Alpha Vantage rate limit reached or error -> return cached stock if available
  if (cachedStock) {
    return {
      success: true,
      stock: cachedStock,
      cached: true,
      notice: avResult.message || 'Alpha Vantage 25 req/day limit reached; serving cached data.',
    };
  }

  // 4. No cache and no external API data available
  return {
    success: false,
    message: `Market data for ${cleanSymbol} is currently unavailable. Free Alpha Vantage API allowance may be reached.`,
  };
};
