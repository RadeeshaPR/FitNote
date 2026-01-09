import { Router } from 'express';
import {
  saveHeartRate,
  getAllHeartRates,
  getLatestHeartRate,
  deleteAllHeartRates
} from '../controllers/heartRateController';

const router = Router();

// POST /api/heart-rate - Save a new heart rate reading
router.post('/', saveHeartRate);

// GET /api/heart-rate - Get all heart rate records
router.get('/', getAllHeartRates);

// GET /api/heart-rate/latest - Get the latest heart rate reading
router.get('/latest', getLatestHeartRate);

// DELETE /api/heart-rate/all - Delete all heart rate records
router.delete('/all', deleteAllHeartRates);

export default router;
