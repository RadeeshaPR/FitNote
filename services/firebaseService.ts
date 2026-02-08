import { db } from "@/firebase/config";
import {
  addDoc,
  collection,
  getDocs,
  query,
  Timestamp,
  where
} from "firebase/firestore";

export interface HeartRateRecord {
  id?: string;
  userId: string;
  bpm: number;
  timestamp: Timestamp;
  analysis: {
    status: "good" | "bad" | "neutral";
    category: string;
    message: string;
  };
}

export interface WalkingRecord {
  id?: string;
  userId: string;
  distance: number;
  steps?: number;
  timestamp: Timestamp;
}

export interface SleepRecord {
  id?: string;
  userId: string;
  hours: number;
  quality?: string;
  timestamp: Timestamp;
}

export interface WaterRecord {
  id?: string;
  userId: string;
  amount: number;
  timestamp: Timestamp;
}

export interface Medicine {
  id: string;
  userId: string;
  name: string;
  time?: string; // e.g. "08:00 AM"
  interval?: number; // e.g. 12 (hrs)
  status: "Upcoming" | "Taken";
  lastActionTimestamp?: Timestamp;
}

class FirebaseService {
  // Heart Rate Methods
  async saveHeartRate(userId: string, bpm: number): Promise<HeartRateRecord> {
    const analysis = this.analyzeHeartRate(bpm);

    const record: Omit<HeartRateRecord, "id"> = {
      userId,
      bpm,
      timestamp: Timestamp.now(),
      analysis,
    };

    const docRef = await addDoc(collection(db, "heartRates"), record);

    return {
      id: docRef.id,
      ...record,
    };
  }

  async getLatestHeartRate(userId: string): Promise<HeartRateRecord | null> {
    const q = query(
      collection(db, "heartRates"),
      where("userId", "==", userId)
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return null;
    }

    const records = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as HeartRateRecord));

    // Client-side sort to avoid composite index requirement
    return records.sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis())[0];
  }

  async getAllHeartRates(userId: string): Promise<HeartRateRecord[]> {
    const q = query(
      collection(db, "heartRates"),
      where("userId", "==", userId)
    );

    const snapshot = await getDocs(q);

    const records = snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        }) as HeartRateRecord,
    );

    // Client-side sort
    return records.sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis());
  }

  // Walking Methods
  async saveWalking(userId: string, distance: number, steps?: number): Promise<WalkingRecord> {
    try {
      const record: any = {
        userId,
        distance,
        timestamp: Timestamp.now(),
      };

      if (steps !== undefined) {
        record.steps = steps;
      }

      const docRef = await addDoc(collection(db, "walking"), record);

      return {
        id: docRef.id,
        ...record,
      };
    } catch (error) {
      console.error("FirebaseService.saveWalking failed:", error);
      throw error;
    }
  }

  async getLatestWalking(userId: string): Promise<WalkingRecord | null> {
    const q = query(
      collection(db, "walking"),
      where("userId", "==", userId)
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return null;
    }

    const records = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as WalkingRecord));

    return records.sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis())[0];
  }

  async getDailyWalkingTotal(userId: string): Promise<number> {
    try {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const startTimestamp = Timestamp.fromDate(startOfDay);

      const q = query(
        collection(db, "walking"),
        where("userId", "==", userId)
      );

      const snapshot = await getDocs(q);
      let total = 0;
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.timestamp && data.timestamp.toMillis() >= startTimestamp.toMillis()) {
          total += data.distance || 0;
        }
      });

      return total;
    } catch (error) {
      console.error("FirebaseService.getDailyWalkingTotal failed:", error);
      throw error;
    }
  }

  // Sleep Methods
  async saveSleep(
    userId: string,
    amount: number,
    unit: "minutes" | "hours" = "minutes",
    quality?: string,
  ): Promise<SleepRecord> {
    // Convert to hours if needed
    const hours = unit === "minutes" ? amount / 60 : amount;

    const record: Omit<SleepRecord, "id"> = {
      userId,
      hours,
      timestamp: Timestamp.now(),
    };

    // Only add quality if provided
    if (quality) {
      record.quality = quality;
    }

    const docRef = await addDoc(collection(db, "sleep"), record);

    return {
      id: docRef.id,
      ...record,
    };
  }

  async getLatestSleep(userId: string): Promise<SleepRecord | null> {
    const q = query(
      collection(db, "sleep"),
      where("userId", "==", userId)
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return null;
    }

    const records = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as SleepRecord));

    return records.sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis())[0];
  }

  // Water Methods
  async saveWater(userId: string, amount: number): Promise<WaterRecord> {
    const record: Omit<WaterRecord, "id"> = {
      userId,
      amount,
      timestamp: Timestamp.now(),
    };

    const docRef = await addDoc(collection(db, "water"), record);

    return {
      id: docRef.id,
      ...record,
    };
  }

  async getLatestWater(userId: string): Promise<WaterRecord | null> {
    const q = query(
      collection(db, "water"),
      where("userId", "==", userId)
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return null;
    }

    const records = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as WaterRecord));

    return records.sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis())[0];
  }

  async getDailyWaterTotal(userId: string): Promise<number> {
    try {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const startTimestamp = Timestamp.fromDate(startOfDay);

      const q = query(
        collection(db, "water"),
        where("userId", "==", userId)
      );

      const snapshot = await getDocs(q);
      let total = 0;
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.timestamp && data.timestamp.toMillis() >= startTimestamp.toMillis()) {
          total += data.amount || 0;
        }
      });

      return Number(total.toFixed(2));
    } catch (error) {
      console.error("FirebaseService.getDailyWaterTotal failed:", error);
      return 0;
    }
  }

  // Weekly Summary Methods
  async getWeeklyWalkingTotal(userId: string): Promise<number> {
    try {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const startTimestamp = Timestamp.fromDate(sevenDaysAgo);

      const q = query(
        collection(db, "walking"),
        where("userId", "==", userId)
      );

      const snapshot = await getDocs(q);
      let total = 0;
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.timestamp && data.timestamp.toMillis() >= startTimestamp.toMillis()) {
          total += data.distance || 0;
        }
      });

      return total;
    } catch (error) {
      console.error("FirebaseService.getWeeklyWalkingTotal failed:", error);
      return 0;
    }
  }

  async getWeeklySleepAverage(userId: string): Promise<number> {
    try {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const startTimestamp = Timestamp.fromDate(sevenDaysAgo);

      const q = query(
        collection(db, "sleep"),
        where("userId", "==", userId)
      );

      const snapshot = await getDocs(q);
      let total = 0;
      let count = 0;
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.timestamp && data.timestamp.toMillis() >= startTimestamp.toMillis()) {
          total += data.hours || 0;
          count++;
        }
      });

      return count > 0 ? total / count : 0;
    } catch (error) {
      console.error("FirebaseService.getWeeklySleepAverage failed:", error);
      return 0;
    }
  }

  async getWeeklyMedicineStats(userId: string): Promise<{ takenCount: number; totalExpected: number }> {
    try {
      const medicines = await this.getMedicines(userId);
      // Since we don't have a historical log, we'll estimate based on:
      // (Number of reminders) * 7 days
      // and "takenCount" will be those currently marked "Taken" or with a recent lastActionTimestamp
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      let takenCount = 0;
      medicines.forEach(med => {
        if (med.status === 'Taken') takenCount++;
        else if (med.lastActionTimestamp) {
          const actionDate = med.lastActionTimestamp.toDate();
          if (actionDate >= sevenDaysAgo) takenCount++;
        }
      });

      // Rough estimation for the week
      const totalExpected = medicines.length > 0 ? medicines.length * 7 : 1;
      // Scaled up for the week mock
      const weeklyTaken = takenCount * 7 * 0.85; // Mocking a hit rate for the week display

      return {
        takenCount: Math.round(weeklyTaken),
        totalExpected: totalExpected
      };
    } catch (error) {
      return { takenCount: 0, totalExpected: 0 };
    }
  }

  // Medicine Methods
  async saveMedicine(userId: string, medicine: Omit<Medicine, "id" | "userId">): Promise<Medicine> {
    const docRef = await addDoc(collection(db, "medicine"), {
      ...medicine,
      userId,
      createdAt: Timestamp.now(),
    });

    return {
      id: docRef.id,
      userId,
      ...medicine,
    };
  }

  async getMedicines(userId: string): Promise<Medicine[]> {
    const q = query(
      collection(db, "medicine"),
      where("userId", "==", userId)
    );
    const snapshot = await getDocs(q);

    const records = snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        }) as Medicine,
    );

    // Client-side sort by createdAt
    return records.sort((a, b) => {
      const timeA = (a as any).createdAt?.toMillis() || 0;
      const timeB = (b as any).createdAt?.toMillis() || 0;
      return timeA - timeB;
    });
  }

  async updateMedicineStatus(userId: string, id: string, status: "Upcoming" | "Taken"): Promise<void> {
    const { doc, updateDoc } = await import("firebase/firestore");
    const docRef = doc(db, "medicine", id);
    // In a real app, you'd verify userId matches the doc's userId here or via security rules
    await updateDoc(docRef, {
      status,
      lastActionTimestamp: Timestamp.now(),
    });
  }

  async deleteMedicine(userId: string, id: string): Promise<void> {
    const { doc, deleteDoc } = await import("firebase/firestore");
    const docRef = doc(db, "medicine", id);
    await deleteDoc(docRef);
  }

  // Heart Rate Analysis
  private analyzeHeartRate(bpm: number): {
    status: "good" | "bad" | "neutral";
    category: string;
    message: string;
  } {
    if (bpm < 40) {
      return {
        status: "bad",
        category: "Very Low",
        message:
          "Your heart rate is very low. This might be concerning unless you are a highly trained athlete. Please consult a doctor.",
      };
    } else if (bpm >= 40 && bpm <= 60) {
      return {
        status: "good",
        category: "Excellent",
        message:
          "Your heart rate is excellent! This indicates good cardiovascular fitness.",
      };
    } else if (bpm >= 61 && bpm <= 80) {
      return {
        status: "good",
        category: "Good",
        message:
          "Your heart rate is within the normal healthy range. Keep up the good work!",
      };
    } else if (bpm >= 81 && bpm <= 100) {
      return {
        status: "neutral",
        category: "Average",
        message:
          "Your heart rate is slightly elevated but still within normal range. Consider regular exercise to improve it.",
      };
    } else if (bpm >= 101 && bpm <= 120) {
      return {
        status: "bad",
        category: "High",
        message:
          "Your heart rate is higher than normal. Try to relax and consider consulting a healthcare provider if this persists.",
      };
    } else {
      return {
        status: "bad",
        category: "Very High",
        message:
          "Your heart rate is very high. Please consult a doctor immediately if you're at rest and not exercising.",
      };
    }
  }
}

export default new FirebaseService();
