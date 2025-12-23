import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { addSleepData, getSleepData } from '../controllers/sleepController';

const router = Router();

router.post('/', authenticate, addSleepData);
router.get('/', authenticate, getSleepData);

export default router;
