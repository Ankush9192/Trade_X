import { createClient } from 'redis';
import logger from '../utils/logger.js';

export const STOCK_CACHE_TTL_SECONDS = 15 * 60; // 15 minutes

let redisClient = null;

/**
 * Initialize and connect the Redis client using REDIS_URL.
 * Failures are logged and do not crash the application.
 */
export const connectRedis = async () => {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

  try {
    redisClient = createClient({
      url: redisUrl,
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 3) {
            logger.warn('Redis reconnect limit reached; falling back to MongoDB/stock service');
            return false;
          }
          return Math.min(retries * 500, 2000);
        },
      },
    });

    redisClient.on('connect', () => {
      logger.info('Redis client connecting');
    });

    redisClient.on('ready', () => {
      logger.info('Redis client connected and ready');
    });

    redisClient.on('error', (error) => {
      logger.error('Redis client error', {
        error: error.message || error.code || 'Connection error',
      });
    });

    await redisClient.connect();
    return true;
  } catch (error) {
    logger.warn('Redis unavailable; continuing without Redis cache', {
      error: error.message || error.code || 'Connection error',
    });
    return false;
  }
};

/**
 * Read JSON-serialized value from Redis.
 * Returns null on cache miss or if Redis is unavailable.
 */
export const getCache = async (key) => {
  if (!redisClient?.isReady) {
    return null;
  }

  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    logger.warn('Redis get failed; falling back to stock service', {
      key,
      error: error.message,
    });
    return null;
  }
};

/**
 * Store JSON-serialized value in Redis with a TTL (default 15 minutes).
 * Returns false if Redis is unavailable or write fails.
 */
export const setCache = async (key, value, ttlSeconds = STOCK_CACHE_TTL_SECONDS) => {
  if (!redisClient?.isReady) {
    return false;
  }

  try {
    await redisClient.setEx(key, ttlSeconds, JSON.stringify(value));
    return true;
  } catch (error) {
    logger.warn('Redis set failed', {
      key,
      error: error.message,
    });
    return false;
  }
};

/**
 * Delete a specific key from Redis.
 */
export const deleteCache = async (key) => {
  if (!redisClient?.isReady) {
    return false;
  }

  try {
    await redisClient.del(key);
    return true;
  } catch (error) {
    logger.warn('Redis delete failed', {
      key,
      error: error.message,
    });
    return false;
  }
};

/**
 * Invalidate cached stock entries when stock data is refreshed.
 */
export const invalidateStockCache = async (symbol) => {
  await deleteCache('stocks:all');
  if (symbol) {
    await deleteCache(`stocks:symbol:${symbol.toUpperCase().trim()}`);
  }
  logger.info('Invalidated stock Redis cache', {
    symbol: symbol ? symbol.toUpperCase().trim() : 'ALL',
  });
};

export default redisClient;
