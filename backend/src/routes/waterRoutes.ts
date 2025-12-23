import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  addWaterIntake,
  getWaterIntake,
  getTodayWaterTotal,
} from '../controllers/waterController';

const router = Router();

router.post('/', authenticate, addWaterIntake);
router.get('/', authenticate, getWaterIntake);
router.get('/today', authenticate, getTodayWaterTotal);

export default router;
