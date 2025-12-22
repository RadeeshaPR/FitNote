import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { db } from '../config/firebase';
import { WaterIntake } from '../models/types';

export const addWaterIntake = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { amount } = req.body;

    const waterData: Omit<WaterIntake, 'id'> = {
      userId,
      amount,
      timestamp: new Date(),
    };

    const docRef = await db.collection('waterIntake').add(waterData);

    res.status(201).json({
      message: 'Water intake added',
      data: { id: docRef.id, ...waterData },
    });
  } catch (error) {
    console.error('Error adding water intake:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getWaterIntake = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { startDate, endDate, limit = 100 } = req.query;

    let query = db
      .collection('waterIntake')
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
    const waterRecords = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json({ data: waterRecords });
  } catch (error) {
    console.error('Error getting water intake:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getTodayWaterTotal = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const snapshot = await db
      .collection('waterIntake')
      .where('userId', '==', userId)
      .where('timestamp', '>=', startOfDay)
      .get();

    const total = snapshot.docs.reduce((sum, doc) => {
      const data = doc.data() as WaterIntake;
      return sum + data.amount;
    }, 0);

    res.json({ total, unit: 'ml' });
  } catch (error) {
    console.error('Error getting today water total:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
