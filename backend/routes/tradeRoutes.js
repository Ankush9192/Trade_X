import express from 'express';
import { buyStock, sellStock, getTradeHistory } from '../controllers/tradeController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All trading routes are protected
router.use(protect);

router.post('/buy', buyStock);
router.post('/sell', sellStock);
router.get('/history', getTradeHistory);

export default router;
