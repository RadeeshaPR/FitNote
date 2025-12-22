import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { db } from '../config/firebase';
import { WalkingData } from '../models/types';

export const addWalkingData = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { steps, distance, calories, duration } = req.body;

    const walkingData: Omit<WalkingData, 'id'> = {
      userId,
      steps,
      distance,
      calories,
      duration,
      timestamp: new Date(),
    };

    const docRef = await db.collection('walkingData').add(walkingData);

    res.status(201).json({
      message: 'Walking data added',
      data: { id: docRef.id, ...walkingData },
    });
  } catch (error) {
    console.error('Error adding walking data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getWalkingData = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { startDate, endDate, limit = 30 } = req.query;

    let query = db
      .collection('walkingData')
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
    const walkingRecords = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json({ data: walkingRecords });
  } catch (error) {
    console.error('Error getting walking data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
