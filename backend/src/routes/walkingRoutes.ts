import { Router } from 'express';
import { verifyToken } from '../middleware/auth';
import { addWalkingData, getWalkingData } from '../controllers/walkingController';

const router = Router();

router.post('/', verifyToken, addWalkingData);
router.get('/', verifyToken, getWalkingData);

export default router;
