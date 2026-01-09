import { Request, Response } from 'express';
import { heartRateDB, generateId, HeartRateRecord } from '../models/types';

/**
 * Analyze heart rate and provide health insights
 */
const analyzeHeartRate = (bpm: number, age: number = 30) => {
  const timestamp = new Date().toISOString();
  
  // Resting heart rate categories
  if (bpm < 40) {
    return {
      status: 'bad' as const,
      category: 'Very Low',
      message: '⚠️ Your heart rate is very low. This could indicate bradycardia. Please consult a healthcare professional if you experience dizziness or fatigue.',
      bpm,
      timestamp
    };
  } else if (bpm >= 40 && bpm < 60) {
    return {
      status: 'neutral' as const,
      category: 'Low (Athletic)',
      message: '💪 Your heart rate is low, which is common in athletes and physically fit individuals. This is generally healthy!',
      bpm,
      timestamp
    };
  } else if (bpm >= 60 && bpm <= 100) {
    return {
      status: 'good' as const,
      category: 'Normal',
      message: '✅ Excellent! Your heart rate is in the normal healthy range. Keep up the good work with your health habits.',
      bpm,
      timestamp
    };
  } else if (bpm > 100 && bpm <= 120) {
    return {
      status: 'neutral' as const,
      category: 'Slightly Elevated',
      message: '📊 Your heart rate is slightly elevated. This could be due to stress, caffeine, or recent physical activity. Consider relaxing.',
      bpm,
      timestamp
    };
  } else if (bpm > 120 && bpm <= 150) {
    return {
      status: 'bad' as const,
      category: 'Elevated',
      message: '⚠️ Your heart rate is elevated. If you\'re at rest, this could indicate stress or anxiety. Consider deep breathing exercises.',
      bpm,
      timestamp
    };
  } else {
    return {
      status: 'bad' as const,
      category: 'Very High',
      message: '🚨 Your heart rate is very high! If at rest and experiencing symptoms like chest pain or shortness of breath, seek medical attention.',
      bpm,
      timestamp
    };
  }
};

/**
 * Save a new heart rate reading
 */
export const saveHeartRate = (req: Request, res: Response) => {
  try {
    const { bpm, userId = 'default', age } = req.body;

    if (!bpm || typeof bpm !== 'number') {
      return res.status(400).json({
        success: false,
        error: 'BPM is required and must be a number'
      });
    }

    if (bpm < 20 || bpm > 250) {
      return res.status(400).json({
        success: false,
        error: 'BPM must be between 20 and 250'
      });
    }

    const analysis = analyzeHeartRate(bpm, age);
    const record: HeartRateRecord = {
      id: generateId(),
      userId,
      bpm,
      analysis,
      createdAt: new Date().toISOString()
    };

    heartRateDB.push(record);

    res.status(201).json({
      success: true,
      data: record,
      message: 'Heart rate saved successfully'
    });
  } catch (error) {
    console.error('Error saving heart rate:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Get all heart rate records for a user
 */
export const getAllHeartRates = (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query;
    const records = heartRateDB.filter(record => record.userId === userId);

    res.json({
      success: true,
      data: records.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
      count: records.length
    });
  } catch (error) {
    console.error('Error fetching heart rates:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Get the latest heart rate reading
 */
export const getLatestHeartRate = (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query;
    const records = heartRateDB.filter(record => record.userId === userId);

    if (records.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No heart rate records found'
      });
    }

    const latest = records.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];

    res.json({
      success: true,
      data: latest,
      message: 'Latest heart rate retrieved'
    });
  } catch (error) {
    console.error('Error fetching latest heart rate:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Delete all heart rate records (for testing)
 */
export const deleteAllHeartRates = (req: Request, res: Response) => {
  try {
    const { userId = 'default' } = req.query;
    const initialLength = heartRateDB.length;
    
    // Remove all records for this user
    for (let i = heartRateDB.length - 1; i >= 0; i--) {
      if (heartRateDB[i].userId === userId) {
        heartRateDB.splice(i, 1);
      }
    }

    const deletedCount = initialLength - heartRateDB.length;

    res.json({
      success: true,
      message: `Deleted ${deletedCount} heart rate records`,
      deletedCount
    });
  } catch (error) {
    console.error('Error deleting heart rates:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};
