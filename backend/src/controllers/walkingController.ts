import { Request, Response } from 'express';
import { calculateCalories, calculateDistanceFromSteps, generateId, walkingDB, stepWalkingDB, WalkingRecord, StepBasedWalkingRecord } from '../models/walkingTypes';

/**
 * Save a new walking record
 */
export const saveWalking = (req: Request, res: Response) => {
  try {
    const { distance, userId = 'default', duration, weight } = req.body;

    if (!distance || typeof distance !== 'number') {
      return res.status(400).json({
        success: false,
        error: 'Distance is required and must be a number (in km)'
      });
    }

    if (distance <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Distance must be greater than 0'
      });
    }

    const record: WalkingRecord = {
      id: generateId(),
      userId,
      distance,
      timestamp: new Date().toISOString(),
      duration: duration ? Number(duration) : undefined,
      caloriesBurned: weight ? calculateCalories(distance, weight) : undefined,
      createdAt: new Date().toISOString()
    };

    walkingDB.push(record);

    res.status(201).json({
      success: true,
      data: record,
      message: 'Walking record saved successfully'
    });
  } catch (error) {
    console.error('Error saving walking record:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Get all walking records for a user
 */
export const getAllWalking = (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query;
    const records = walkingDB.filter(record => record.userId === userId);

    const stats = {
      totalDistance: records.reduce((sum, r) => sum + r.distance, 0),
      totalRecords: records.length,
      averageDistance: records.length > 0 ? records.reduce((sum, r) => sum + r.distance, 0) / records.length : 0,
      totalCalories: records.reduce((sum, r) => sum + (r.caloriesBurned || 0), 0)
    };

    res.status(200).json({
      success: true,
      data: records,
      stats,
      count: records.length
    });
  } catch (error) {
    console.error('Error fetching walking records:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Get the latest walking record
 */
export const getLatestWalking = (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query;
    const records = walkingDB.filter(record => record.userId === userId);

    if (records.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No walking records found'
      });
    }

    const latest = records[records.length - 1];
    res.status(200).json({
      success: true,
      data: latest,
      message: 'Latest walking record retrieved'
    });
  } catch (error) {
    console.error('Error fetching latest walking record:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Get walking statistics for a user
 */
export const getWalkingStats = (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query;
    const records = walkingDB.filter(record => record.userId === userId);

    if (records.length === 0) {
      return res.status(200).json({
        success: true,
        stats: {
          totalDistance: 0,
          totalRecords: 0,
          averageDistance: 0,
          totalCalories: 0,
          maxDistance: 0,
          minDistance: 0
        },
        message: 'No walking data available'
      });
    }

    const totalDistance = records.reduce((sum, r) => sum + r.distance, 0);
    const distances = records.map(r => r.distance);
    const totalCalories = records.reduce((sum, r) => sum + (r.caloriesBurned || 0), 0);

    res.status(200).json({
      success: true,
      stats: {
        totalDistance: Math.round(totalDistance * 100) / 100,
        totalRecords: records.length,
        averageDistance: Math.round((totalDistance / records.length) * 100) / 100,
        totalCalories,
        maxDistance: Math.max(...distances),
        minDistance: Math.min(...distances)
      },
      message: 'Walking statistics retrieved'
    });
  } catch (error) {
    console.error('Error fetching walking stats:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Delete all walking records (for testing)
 */
export const deleteAllWalking = (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query;
    const initialLength = walkingDB.length;
    
    // Remove all records for the user
    walkingDB.splice(0, walkingDB.length, ...walkingDB.filter(record => record.userId !== userId));

    res.status(200).json({
      success: true,
      message: `Deleted ${initialLength - walkingDB.length} walking records`
    });
  } catch (error) {
    console.error('Error deleting walking records:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Save walking record from steps (auto calculate distance)
 */
export const saveWalkingFromSteps = (req: Request, res: Response) => {
  try {
    const { steps, userId = 'default' } = req.body;

    if (!steps || typeof steps !== 'number') {
      return res.status(400).json({
        success: false,
        error: 'Steps is required and must be a number'
      });
    }

    if (steps <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Steps must be greater than 0'
      });
    }

    // Calculate distance from steps
    const distance = calculateDistanceFromSteps(steps);

    const record: StepBasedWalkingRecord = {
      id: generateId(),
      userId,
      steps,
      distance,
      timestamp: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    stepWalkingDB.push(record);

    res.status(201).json({
      success: true,
      data: record,
      message: `Walking record saved! ${steps} steps converted to ${distance} km`
    });
  } catch (error) {
    console.error('Error saving step-based walking record:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Get all step-based walking records
 */
export const getAllStepWalking = (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query;
    const records = stepWalkingDB.filter(record => record.userId === userId);

    const stats = {
      totalSteps: records.reduce((sum, r) => sum + r.steps, 0),
      totalDistance: Math.round(records.reduce((sum, r) => sum + r.distance, 0) * 100) / 100,
      totalRecords: records.length,
      averageSteps: records.length > 0 ? Math.round(records.reduce((sum, r) => sum + r.steps, 0) / records.length) : 0,
      averageDistance: records.length > 0 ? Math.round((records.reduce((sum, r) => sum + r.distance, 0) / records.length) * 100) / 100 : 0
    };

    res.status(200).json({
      success: true,
      data: records,
      stats,
      count: records.length
    });
  } catch (error) {
    console.error('Error fetching step-based walking records:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Get step-based walking statistics
 */
export const getStepWalkingStats = (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query;
    const records = stepWalkingDB.filter(record => record.userId === userId);

    if (records.length === 0) {
      return res.status(200).json({
        success: true,
        stats: {
          totalSteps: 0,
          totalDistance: 0,
          totalRecords: 0,
          averageSteps: 0,
          averageDistance: 0,
          maxSteps: 0,
          minSteps: 0,
          maxDistance: 0,
          minDistance: 0
        },
        message: 'No step-based walking data available'
      });
    }

    const totalSteps = records.reduce((sum, r) => sum + r.steps, 0);
    const totalDistance = records.reduce((sum, r) => sum + r.distance, 0);
    const steps = records.map(r => r.steps);
    const distances = records.map(r => r.distance);

    res.status(200).json({
      success: true,
      stats: {
        totalSteps,
        totalDistance: Math.round(totalDistance * 100) / 100,
        totalRecords: records.length,
        averageSteps: Math.round(totalSteps / records.length),
        averageDistance: Math.round((totalDistance / records.length) * 100) / 100,
        maxSteps: Math.max(...steps),
        minSteps: Math.min(...steps),
        maxDistance: Math.max(...distances),
        minDistance: Math.min(...distances)
      },
      message: 'Step-based walking statistics retrieved'
    });
  } catch (error) {
    console.error('Error fetching step-based walking stats:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Delete all step-based walking records
 */
export const deleteAllStepWalking = (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query;
    const initialLength = stepWalkingDB.length;
    
    // Remove all records for the user
    stepWalkingDB.splice(0, stepWalkingDB.length, ...stepWalkingDB.filter(record => record.userId !== userId));

    res.status(200).json({
      success: true,
      message: `Deleted ${initialLength - stepWalkingDB.length} step-based walking records`
    });
  } catch (error) {
    console.error('Error deleting step-based walking records:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};
