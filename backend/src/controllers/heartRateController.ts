import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { db } from '../config/firebase';
import { HeartRateData } from '../models/types';

export const addHeartRate = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { bpm, activity } = req.body;

    const heartRateData: Omit<HeartRateData, 'id'> = {
      userId,
      bpm,
      activity,
      timestamp: new Date(),
    };

    const docRef = await db.collection('heartRates').add(heartRateData);

    res.status(201).json({
      message: 'Heart rate data added',
      data: { id: docRef.id, ...heartRateData },
    });
  } catch (error) {
    console.error('Error adding heart rate:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getHeartRates = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { startDate, endDate, limit = 100 } = req.query;

    let query = db
      .collection('heartRates')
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
    const heartRates = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json({ data: heartRates });
  } catch (error) {
    console.error('Error getting heart rates:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
