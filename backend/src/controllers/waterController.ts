import { Request, Response } from 'express';
import { generateWaterId, waterDB, WaterIntakeRecord } from '../models/types';

const isSameDay = (dateA: Date, dateB: Date) => {
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
};

const getTodayRecords = (userId: string) => {
  const today = new Date();
  return waterDB.filter(record => record.userId === userId && isSameDay(new Date(record.createdAt), today));
};

const buildTotals = (records: WaterIntakeRecord[]) => {
  const totalMl = records.reduce((sum, record) => sum + record.amountMl, 0);
  return {
    totalMl,
    totalLiters: Number((totalMl / 1000).toFixed(2)),
    count: records.length,
  };
};

export const saveWaterIntake = (req: Request, res: Response) => {
  try {
    const { amountMl, userId = 'default' } = req.body;

    if (amountMl === undefined || typeof amountMl !== 'number' || Number.isNaN(amountMl)) {
      return res.status(400).json({ success: false, error: 'amountMl is required and must be a number' });
    }

    if (amountMl <= 0 || amountMl > 5000) {
      return res.status(400).json({ success: false, error: 'amountMl must be between 1 and 5000 milliliters' });
    }

    const record: WaterIntakeRecord = {
      id: generateWaterId(),
      userId,
      amountMl,
      createdAt: new Date().toISOString(),
    };

    waterDB.push(record);

    const todayTotals = buildTotals(getTodayRecords(userId));

    return res.status(201).json({
      success: true,
      data: record,
      totals: todayTotals,
      message: 'Water intake saved successfully',
    });
  } catch (error) {
    console.error('Error saving water intake:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const getTodayWaterIntake = (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query as { userId?: string };
    const records = getTodayRecords(userId);
    const totals = buildTotals(records);

    return res.json({
      success: true,
      data: records.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
      totals,
      message: 'Water intake for today retrieved',
    });
  } catch (error) {
    console.error('Error fetching today\'s water intake:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const getAllWaterIntake = (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query as { userId?: string };
    const records = waterDB.filter(record => record.userId === userId);

    return res.json({
      success: true,
      data: records.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
      count: records.length,
    });
  } catch (error) {
    console.error('Error fetching water intake:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const deleteAllWaterIntake = (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query as { userId?: string };
    const initialLength = waterDB.length;

    for (let i = waterDB.length - 1; i >= 0; i--) {
      if (waterDB[i].userId === userId) {
        waterDB.splice(i, 1);
      }
    }

    const deletedCount = initialLength - waterDB.length;

    return res.json({
      success: true,
      message: `Deleted ${deletedCount} water intake records`,
      deletedCount,
    });
  } catch (error) {
    console.error('Error deleting water intake:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
};
