import { Router } from 'express';
import {
    getWalkingHistory,
    saveWalkingData
} from '../controllers/walking.controller';

const router = Router();

router.post('/walking', saveWalkingData);
router.get('/walking', getWalkingHistory);

export default router;
