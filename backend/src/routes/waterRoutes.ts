import { Router } from 'express';
import { verifyToken } from '../middleware/auth';
import {
  addWaterIntake,
  getWaterIntake,
  getTodayWaterTotal,
} from '../controllers/waterController';

const router = Router();

router.post('/', verifyToken, addWaterIntake);
router.get('/', verifyToken, getWaterIntake);
router.get('/today', verifyToken, getTodayWaterTotal);

export default router;
