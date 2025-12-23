import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { addWalkingData, getWalkingData } from '../controllers/walkingController';

const router = Router();

router.post('/', authenticate, addWalkingData);
router.get('/', authenticate, getWalkingData);

export default router;
