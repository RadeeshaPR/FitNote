import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Water } from '../models/types';

export const addWaterIntake = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { amount } = req.body;

    const waterData = await Water.create({
      userId,
      amount,
    });

    res.status(201).json({
      message: 'Water intake added',
      data: waterData,
    });
  } catch (error) {
    console.error('Error adding water intake:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getWaterIntake = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const waterRecords = await Water.find(query)
      .sort({ timestamp: -1 })
      .limit(Number(limit));

    res.json({ data: waterRecords });
  } catch (error) {
    console.error('Error getting water intake:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getTodayWaterTotal = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const result = await Water.aggregate([
      {
        $match: {
          userId,
          timestamp: { $gte: startOfDay },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
        },
      },
    ]);

    const total = result.length > 0 ? result[0].total : 0;

    res.json({ total, unit: 'ml' });
  } catch (error) {
    console.error('Error getting today water total:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
