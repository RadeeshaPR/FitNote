import { Request, Response } from 'express';
import { collection, addDoc, getDocs, query, where, orderBy, Timestamp, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

/**
 * Save a water entry (amount in ml)
 */
export const saveWater = async (req: Request, res: Response) => {
  try {
    const { amountMl, userId = 'default' } = req.body;

    if (amountMl === undefined || typeof amountMl !== 'number') {
      return res.status(400).json({ success: false, error: 'amountMl is required and must be a number (milliliters)' });
    }

    if (amountMl <= 0 || amountMl > 20000) {
      return res.status(400).json({ success: false, error: 'amountMl must be between 1 and 20000' });
    }

    const record = {
      userId,
      amountMl,
      createdAt: Timestamp.now()
    };

    const docRef = await addDoc(collection(db, 'water'), record);

    res.status(201).json({ 
      success: true, 
      data: { id: docRef.id, ...record }, 
      message: 'Water entry saved to Firebase' 
    });
  } catch (error) {
    console.error('Error saving water:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

/**
 * Get all water records for a user
 */
export const getAllWater = async (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query as any;
    
    const q = query(
      collection(db, 'water'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    const records = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json({ success: true, count: records.length, data: records });
  } catch (error) {
    console.error('Error fetching water records:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

/**
 * Get today's total and status for a user
 * Query params: userId, targetMl (optional, default 2500)
 */
export const getTodaySummary = async (req: Request, res: Response) => {
  try {
    const { userId = 'default', targetMl = '2500' } = req.query as any;
    const target = Number(targetMl) || 2500;

    // Get all records for user and filter in memory
    const q = query(
      collection(db, 'water'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    
    // Get start of today in local time
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startOfDayMs = today.getTime();
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const endOfDayMs = tomorrow.getTime();

    // Filter records for today
    const todayRecords = snapshot.docs
      .map(doc => doc.data())
      .filter((r: any) => {
        const timestamp = r.createdAt?.toMillis ? r.createdAt.toMillis() : new Date(r.createdAt).getTime();
        return timestamp >= startOfDayMs && timestamp < endOfDayMs;
      });

    const totalMl = todayRecords.reduce((sum: number, r: any) => sum + r.amountMl, 0);
    const totalLiters = Number((totalMl / 1000).toFixed(2));
    const remainingMl = Math.max(0, target - totalMl);
    const remainingLiters = Number((remainingMl / 1000).toFixed(2));
    const status = totalMl >= target ? 'good' : 'bad';

    res.json({
      success: true,
      data: {
        totalMl,
        totalLiters,
        targetMl: target,
        remainingMl,
        remainingLiters,
        status
      }
    });
  } catch (error) {
    console.error('Error getting today summary:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

/**
 * Delete all water records for a user (testing)
 */
export const deleteAllWater = async (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query as any;

    const q = query(
      collection(db, 'water'),
      where('userId', '==', userId)
    );

    const snapshot = await getDocs(q);
    const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);

    const deleted = snapshot.docs.length;
    res.json({ success: true, message: `Deleted ${deleted} water records from Firebase`, deletedCount: deleted });
  } catch (error) {
    console.error('Error deleting water records:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};
