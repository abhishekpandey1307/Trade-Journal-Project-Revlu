// Trades router: protects all /api/trades endpoints and maps them to tradeController handlers.
import { Router } from 'express';
import {
  createTrade,
  deleteTrade,
  exportTradesCsv,
  getTradeStats,
  listTrades,
  updateTrade,
} from '../controllers/tradeController.js';
import { createAuthMiddleware } from '../middleware/auth.js';

const router = Router();
const requireAuth = createAuthMiddleware();

router.use(requireAuth);

router.get('/stats', getTradeStats);
router.get('/export', exportTradesCsv);
router.get('/', listTrades);
router.post('/', createTrade);
router.patch('/:id', updateTrade);
router.delete('/:id', deleteTrade);

export default router;
