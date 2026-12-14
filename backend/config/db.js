
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend/.env explicitly
dotenv.config({
  path: path.resolve(__dirname, '../.env'),
  override: true,
});

mongoose.set('bufferCommands', false);

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  logger.info('Checking MongoDB configuration', { uriLoaded: Boolean(uri) });

  if (
    !uri ||
    (!uri.startsWith('mongodb://') &&
      !uri.startsWith('mongodb+srv://'))
  ) {
    logger.error('Invalid or missing MongoDB connection string');
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });

    logger.info('MongoDB Atlas connected', {
      host: conn.connection.host,
    });

    return true;
  } catch (error) {
    logger.error('MongoDB connection failed', {
      error: error.message,
    });
    return false;
  }
};
