import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Walking } from '../models/types';

export const addWalkingData = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { steps, distance, calories, duration } = req.body;

    const walkingData = await Walking.create({
      userId,
      steps,
      distance,
      calories,
      duration,
    });

    res.status(201).json({
      message: 'Walking data added',
      data: walkingData,
    });
  } catch (error) {
    console.error('Error adding walking data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getWalkingData = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { startDate, endDate, limit = 30 } = req.query;

    const query: any = { userId };
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate as string);
      if (endDate) query.timestamp.$lte = new Date(endDate as string);
    }

    const walkingRecords = await Walking.find(query)
      .sort({ timestamp: -1 })
      .limit(Number(limit));

    res.json({ data: walkingRecords });
  } catch (error) {
    console.error('Error getting walking data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
