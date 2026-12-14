
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import morgan from 'morgan';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { connectDB } from './config/db.js';
import { connectRedis } from './config/redis.js';
import { seedInitialStockCache } from './services/alphaVantageService.js';
import logger from './utils/logger.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import stockRoutes from './routes/stockRoutes.js';
import tradeRoutes from './routes/tradeRoutes.js';
import portfolioRoutes from './routes/portfolioRoutes.js';
import watchlistRoutes from './routes/watchlistRoutes.js';

// Load environment variables from backend/.env
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json());

// HTTP request logging via Morgan -> Winston
app.use(
  morgan(
    (tokens, req, res) =>
      JSON.stringify({
        method: tokens.method(req, res),
        url: tokens.url(req, res),
        status: Number(tokens.status(req, res)),
        responseTimeMs: Number(tokens['response-time'](req, res)),
      }),
    {
      stream: {
        write: (message) => {
          const httpLog = JSON.parse(message);
          logger.info('HTTP Request', httpLog);
        },
      },
    }
  )
);

// Health check endpoint
app.get('/api/health', (req, res) => {
  const dbStatus =
    mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';

  res.json({
    status: 'OK',
    server: 'TradeX Virtual Trading Backend API',
    version: '2.0.0 (MERN Evaluation)',
    timestamp: new Date().toISOString(),
    database: dbStatus,
    marketDataProvider: 'Alpha Vantage (End-of-day market data)',
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/stocks', stockRoutes);
app.use('/api/trades', tradeRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/watchlist', watchlistRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized error handler
app.use((err, req, res, next) => {
  logger.error('Unhandled server error', {
    method: req.method,
    url: req.originalUrl,
    status: err.status || 500,
    error: err.message,
    stack: err.stack,
  });

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Connect to MongoDB Atlas, seed initial cache, and start Express server
const startServer = async () => {
  try {
    const isConnected = await connectDB();

    if (!isConnected) {
      logger.error('Failed to connect to MongoDB. Exiting...');
      process.exit(1);
    }

    logger.info('Initializing stock cache...');
    await seedInitialStockCache();
    logger.info('Stock cache initialized');

    await connectRedis();

    app.listen(PORT, () => {
      logger.info('TradeX Server started', {
        port: PORT,
        url: `http://localhost:${PORT}`,
        healthCheck: `http://localhost:${PORT}/api/health`,
      });
    });
  } catch (error) {
    logger.error('Server startup error', {
      error: error.message,
      stack: error.stack,
    });
    process.exit(1);
  }
};

startServer();
