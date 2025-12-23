import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Sleep } from '../models/types';

export const addSleepData = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { duration, quality, startTime, endTime } = req.body;

    const sleepData = await Sleep.create({
      userId,
      duration,
      quality,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
    });

    res.status(201).json({
      message: 'Sleep data added',
      data: sleepData,
    });
  } catch (error) {
    console.error('Error adding sleep data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getSleepData = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const sleepRecords = await Sleep.find(query)
      .sort({ timestamp: -1 })
      .limit(Number(limit));

    res.json({ data: sleepRecords });
  } catch (error) {
    console.error('Error getting sleep data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
