import { Router } from 'express';
import { saveWater, getAllWater, getTodaySummary, deleteAllWater } from '../controllers/waterController';

const router = Router();

// POST /api/water/add  { amountMl, userId }
router.post('/add', saveWater);

// GET /api/water?userId=...
router.get('/', getAllWater);

// GET /api/water/today?userId=...&targetMl=2500
router.get('/today', getTodaySummary);

// DELETE /api/water?userId=...
router.delete('/', deleteAllWater);

export default router;
