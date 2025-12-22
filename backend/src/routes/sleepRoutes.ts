import { Router } from 'express';
import { verifyToken } from '../middleware/auth';
import { addSleepData, getSleepData } from '../controllers/sleepController';

const router = Router();

router.post('/', verifyToken, addSleepData);
router.get('/', verifyToken, getSleepData);

export default router;
