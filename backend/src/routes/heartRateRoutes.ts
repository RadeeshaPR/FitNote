import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { addHeartRate, getHeartRates } from '../controllers/heartRateController';

const router = Router();

router.post('/', authenticate, addHeartRate);
router.get('/', authenticate, getHeartRates);

export default router;
