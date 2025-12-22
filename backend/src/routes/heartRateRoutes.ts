import { Router } from 'express';
import { verifyToken } from '../middleware/auth';
import { addHeartRate, getHeartRates } from '../controllers/heartRateController';

const router = Router();

router.post('/', verifyToken, addHeartRate);
router.get('/', verifyToken, getHeartRates);

export default router;
