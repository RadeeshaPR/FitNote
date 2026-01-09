import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit,
  where,
  Timestamp 
} from 'firebase/firestore';
import { db } from '@/firebase/config';

export interface HeartRateRecord {
  id?: string;
  bpm: number;
  timestamp: Timestamp;
  analysis: {
    status: 'good' | 'bad' | 'neutral';
    category: string;
    message: string;
  };
}

export interface WalkingRecord {
  id?: string;
  distance: number;
  steps?: number;
  timestamp: Timestamp;
}

export interface SleepRecord {
  id?: string;
  hours: number;
  quality?: string;
  timestamp: Timestamp;
}

export interface WaterRecord {
  id?: string;
  amount: number;
  timestamp: Timestamp;
}

class FirebaseService {
  // Heart Rate Methods
  async saveHeartRate(bpm: number): Promise<HeartRateRecord> {
    const analysis = this.analyzeHeartRate(bpm);
    
    const record: Omit<HeartRateRecord, 'id'> = {
      bpm,
      timestamp: Timestamp.now(),
      analysis
    };

    const docRef = await addDoc(collection(db, 'heartRates'), record);
    
    return {
      id: docRef.id,
      ...record
    };
  }

  async getLatestHeartRate(): Promise<HeartRateRecord | null> {
    const q = query(
      collection(db, 'heartRates'),
      orderBy('timestamp', 'desc'),
      limit(1)
    );

    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data()
    } as HeartRateRecord;
  }

  async getAllHeartRates(): Promise<HeartRateRecord[]> {
    const q = query(
      collection(db, 'heartRates'),
      orderBy('timestamp', 'desc')
    );

    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as HeartRateRecord));
  }

  // Walking Methods
  async saveWalking(distance: number, steps?: number): Promise<WalkingRecord> {
    const record: Omit<WalkingRecord, 'id'> = {
      distance,
      steps,
      timestamp: Timestamp.now()
    };

    const docRef = await addDoc(collection(db, 'walking'), record);
    
    return {
      id: docRef.id,
      ...record
    };
  }

  async getLatestWalking(): Promise<WalkingRecord | null> {
    const q = query(
      collection(db, 'walking'),
      orderBy('timestamp', 'desc'),
      limit(1)
    );

    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data()
    } as WalkingRecord;
  }

  // Sleep Methods
  async saveSleep(hours: number, quality?: string): Promise<SleepRecord> {
    const record: Omit<SleepRecord, 'id'> = {
      hours,
      quality,
      timestamp: Timestamp.now()
    };

    const docRef = await addDoc(collection(db, 'sleep'), record);
    
    return {
      id: docRef.id,
      ...record
    };
  }

  async getLatestSleep(): Promise<SleepRecord | null> {
    const q = query(
      collection(db, 'sleeping'),
      orderBy('timestamp', 'desc'),
      limit(1)
    );

    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data()
    } as SleepRecord;
  }

  // Water Methods
  async saveWater(amount: number): Promise<WaterRecord> {
    const record: Omit<WaterRecord, 'id'> = {
      amount,
      timestamp: Timestamp.now()
    };

    const docRef = await addDoc(collection(db, 'water'), record);
    
    return {
      id: docRef.id,
      ...record
    };
  }

  async getLatestWater(): Promise<WaterRecord | null> {
    const q = query(
      collection(db, 'water'),
      orderBy('timestamp', 'desc'),
      limit(1)
    );

    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data()
    } as WaterRecord;
  }

  // Heart Rate Analysis
  private analyzeHeartRate(bpm: number): {
    status: 'good' | 'bad' | 'neutral';
    category: string;
    message: string;
  } {
    if (bpm < 40) {
      return {
        status: 'bad',
        category: 'Very Low',
        message: 'Your heart rate is very low. This might be concerning unless you are a highly trained athlete. Please consult a doctor.'
      };
    } else if (bpm >= 40 && bpm <= 60) {
      return {
        status: 'good',
        category: 'Excellent',
        message: 'Your heart rate is excellent! This indicates good cardiovascular fitness.'
      };
    } else if (bpm >= 61 && bpm <= 80) {
      return {
        status: 'good',
        category: 'Good',
        message: 'Your heart rate is within the normal healthy range. Keep up the good work!'
      };
    } else if (bpm >= 81 && bpm <= 100) {
      return {
        status: 'neutral',
        category: 'Average',
        message: 'Your heart rate is slightly elevated but still within normal range. Consider regular exercise to improve it.'
      };
    } else if (bpm >= 101 && bpm <= 120) {
      return {
        status: 'bad',
        category: 'High',
        message: 'Your heart rate is higher than normal. Try to relax and consider consulting a healthcare provider if this persists.'
      };
    } else {
      return {
        status: 'bad',
        category: 'Very High',
        message: "Your heart rate is very high. Please consult a doctor immediately if you're at rest and not exercising."
      };
    }
  }
}

export default new FirebaseService();
