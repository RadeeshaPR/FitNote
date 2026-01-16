import { Router } from 'express';
import {
    deleteAllWaterIntake,
    getAllWaterIntake,
    getTodayWaterIntake,
    saveWaterIntake,
} from '../controllers/waterController';

const router = Router();

// POST /api/water - Save a new water intake entry
router.post('/', saveWaterIntake);

// GET /api/water/today - Get today's water intake entries and totals
router.get('/today', getTodayWaterIntake);

// GET /api/water - Get all water intake records for a user
router.get('/', getAllWaterIntake);

// DELETE /api/water/all - Delete all water intake records for a user (testing/reset)
router.delete('/all', deleteAllWaterIntake);

export default router;
