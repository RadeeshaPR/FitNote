import { Router } from 'express';
import {
    deleteAllWalking,
    getAllWalking,
    getLatestWalking,
    getWalkingStats,
    saveWalking,
    saveWalkingFromSteps,
    getAllStepWalking,
    getStepWalkingStats,
    deleteAllStepWalking
} from '../controllers/walkingController';

const router = Router();

// Regular walking routes
// POST /api/walking - Save a new walking record
router.post('/', saveWalking);

// GET /api/walking - Get all walking records for a user
router.get('/', getAllWalking);

// GET /api/walking/latest - Get the latest walking record
router.get('/latest', getLatestWalking);

// GET /api/walking/stats - Get walking statistics
router.get('/stats', getWalkingStats);

// DELETE /api/walking/all - Delete all walking records
router.delete('/all', deleteAllWalking);

// Step-based walking routes (auto-calculate distance from steps)
// POST /api/walking/steps/save - Save walking record from steps
router.post('/steps/save', saveWalkingFromSteps);

// GET /api/walking/steps - Get all step-based walking records
router.get('/steps', getAllStepWalking);

// GET /api/walking/steps/stats - Get step-based walking statistics
router.get('/steps/stats', getStepWalkingStats);

// DELETE /api/walking/steps/all - Delete all step-based walking records
router.delete('/steps/all', deleteAllStepWalking);

export default router;
