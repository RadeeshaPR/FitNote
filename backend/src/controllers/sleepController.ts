import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { db } from '../config/firebase';
import { SleepData } from '../models/types';

export const addSleepData = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { duration, quality, startTime, endTime } = req.body;

    const sleepData: Omit<SleepData, 'id'> = {
      userId,
      duration,
      quality,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      timestamp: new Date(),
    };

    const docRef = await db.collection('sleepData').add(sleepData);

    res.status(201).json({
      message: 'Sleep data added',
      data: { id: docRef.id, ...sleepData },
    });
  } catch (error) {
    console.error('Error adding sleep data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getSleepData = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { startDate, endDate, limit = 30 } = req.query;

    let query = db
      .collection('sleepData')
      .where('userId', '==', userId)
      .orderBy('timestamp', 'desc')
      .limit(Number(limit));

    if (startDate) {
      query = query.where('timestamp', '>=', new Date(startDate as string));
    }
    if (endDate) {
      query = query.where('timestamp', '<=', new Date(endDate as string));
    }

    const snapshot = await query.get();
    const sleepRecords = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json({ data: sleepRecords });
  } catch (error) {
    console.error('Error getting sleep data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
