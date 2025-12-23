import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { HeartRate } from '../models/types';

export const addHeartRate = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { bpm, activity } = req.body;

    const heartRate = await HeartRate.create({
      userId,
      bpm,
      activity,
    });

    res.status(201).json({
      message: 'Heart rate data added',
      data: heartRate,
    });
  } catch (error) {
    console.error('Error adding heart rate:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getHeartRates = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { startDate, endDate, limit = 100 } = req.query;

    const query: any = { userId };
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate as string);
      if (endDate) query.timestamp.$lte = new Date(endDate as string);
    }

    const heartRates = await HeartRate.find(query)
      .sort({ timestamp: -1 })
      .limit(Number(limit));

    res.json({ data: heartRates });
  } catch (error) {
    console.error('Error getting heart rates:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
