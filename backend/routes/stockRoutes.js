import express from 'express';
import {
  getAllStocks,
  getStockDetails,
  searchStocks,
} from '../controllers/stockController.js';

const router = express.Router();

// Search endpoint must be defined before /:symbol
router.get('/search', searchStocks);
router.get('/', getAllStocks);
router.get('/:symbol', getStockDetails);

export default router;
