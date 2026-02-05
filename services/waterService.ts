import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  where,
  Timestamp
} from 'firebase/firestore';
import { db } from '@/firebase/config';

export interface WaterRecord {
  id?: string;
  amountMl: number;
  timestamp: Timestamp | any;
  userId?: string;
}

export interface TodaySummary {
  totalMl: number;
  totalLiters: number;
  targetMl: number;
  remainingMl: number;
  remainingLiters: number;
  status: 'good' | 'bad';
}

class WaterService {
  /**
   * Save water entry directly to Firebase
   */
  async saveWater(amountMl: number, userId: string = 'default'): Promise<WaterRecord> {
    try {
      const record = {
        userId,
        amountMl,
        timestamp: Timestamp.now()
      };

      const docRef = await addDoc(collection(db, 'water'), record);
      
      return {
        id: docRef.id,
        ...record
      };
    } catch (error) {
      console.error('Error saving water to Firebase:', error);
      throw error;
    }
  }

  /**
   * Get today's water summary from Firebase
   */
  async getTodaySummary(userId: string = 'default', targetMl: number = 2500): Promise<TodaySummary> {
    try {
      // Simplified query - just get all water records and filter in memory
      // This avoids needing a composite index in Firestore
      const q = query(
        collection(db, 'water'),
        orderBy('timestamp', 'desc')
      );

      const snapshot = await getDocs(q);
      
      // Get start of today in local time
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const startOfDayMs = today.getTime();
      
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const endOfDayMs = tomorrow.getTime();

      // Filter records for today and this user
      const todayRecords = snapshot.docs
        .map(doc => doc.data() as WaterRecord)
        .filter((r: any) => {
          // Check userId
          if (r.userId !== userId) return false;
          
          // Check if today
          const timestamp = r.timestamp?.toMillis ? r.timestamp.toMillis() : new Date(r.timestamp).getTime();
          return timestamp >= startOfDayMs && timestamp < endOfDayMs;
        });

      const totalMl = todayRecords.reduce((sum: number, r: any) => sum + (r.amountMl || 0), 0);
      const totalLiters = Number((totalMl / 1000).toFixed(2));
      const remainingMl = Math.max(0, targetMl - totalMl);
      const remainingLiters = Number((remainingMl / 1000).toFixed(2));
      const status = totalMl >= targetMl ? 'good' : 'bad';

      return {
        totalMl,
        totalLiters,
        targetMl,
        remainingMl,
        remainingLiters,
        status
      };
    } catch (error) {
      console.error('Error getting water summary from Firebase:', error);
      console.error('Error details:', error);
      throw error;
    }
  }

  /**
   * Get all water records from Firebase
   */
  async getAllWater(userId: string = 'default'): Promise<WaterRecord[]> {
    try {
      // Simplified query without where clause to avoid index requirement
      const q = query(
        collection(db, 'water'),
        orderBy('timestamp', 'desc')
      );

      const snapshot = await getDocs(q);
      
      // Filter by userId in memory
      return snapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data()
        } as WaterRecord))
        .filter(record => record.userId === userId);
    } catch (error) {
      console.error('Error getting water records from Firebase:', error);
      throw error;
    }
  }
}

export default new WaterService();
