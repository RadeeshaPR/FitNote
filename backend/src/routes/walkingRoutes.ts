import { Router } from 'express';
import {
    deleteAllStepWalking,
    deleteAllWalking,
    getActiveWalkingGoal,
    getAllStepWalking,
    getAllWalking,
    getAllWalkingGoals,
    getLatestWalking,
    getStepWalkingStats,
    getWalkingStats,
    saveWalking,
    saveWalkingFromSteps,
    startWalkingGoal,
    stopWalkingGoal,
    updateWalkingGoal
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

// Walking Goal Routes (Distance Tracking)
// POST /api/walking/goals/start - Start a new walking goal with target distance
router.post('/goals/start', startWalkingGoal);

// PUT /api/walking/goals/update - Update current distance and check for completion
router.put('/goals/update', updateWalkingGoal);

// GET /api/walking/goals/active - Get the current active walking goal
router.get('/goals/active', getActiveWalkingGoal);

// GET /api/walking/goals - Get all walking goals (active and completed)
router.get('/goals', getAllWalkingGoals);

// POST /api/walking/goals/stop - Stop tracking a walking goal
router.post('/goals/stop', stopWalkingGoal);

export default router;
