import { Request, Response } from 'express';
import {
  generateId,
  walkingDB,
  WalkingRecord
} from '../models/walkingTypes';

const STEP_LENGTH_METERS = 0.75; // average step length

export const saveWalkingData = (req: Request, res: Response) => {
  try {
    const { steps, goalKm, userId = 'default' } = req.body;

    if (typeof steps !== 'number' || typeof goalKm !== 'number') {
      return res.status(400).json({
        success: false,
        error: 'steps and goalKm must be numbers'
      });
    }

    const distanceKm = (steps * STEP_LENGTH_METERS) / 1000;
    const completed = distanceKm >= goalKm;

    const record: WalkingRecord = {
      id: generateId(),
      userId,
      steps,
      distanceKm,
      goalKm,
      completed,
      createdAt: new Date().toISOString()
    };

    walkingDB.push(record);

    res.status(201).json({
      success: true,
      data: record,
      message: completed
        ? '🎉 Walking goal completed!'
        : 'Walking data saved'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

export const getWalkingHistory = (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query;

    const records = walkingDB.filter(
      r => r.userId === userId
    );

    res.json({
      success: true,
      data: records
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};
