import { Request, Response } from "express";
import {
    addDoc,
    collection,
    getDocs,
    limit,
    orderBy,
    query
} from "firebase/firestore";
import { db } from "../../config/firebase";
import { SleepRecord } from "../models/types";

/**
 * Convert time to hours
 */
const convertToHours = (amount: number, unit: "minutes" | "hours"): number => {
  if (unit === "minutes") {
    return amount / 60;
  }
  return amount;
};

/**
 * Save sleep record
 * POST /api/sleep/save
 * Body: { amount: number, unit: 'minutes' | 'hours', quality?: string }
 */
export const saveSleep = async (req: Request, res: Response): Promise<void> => {
  try {
    const { amount, unit, quality } = req.body;

    // Validation
    if (!amount || !unit) {
      res.status(400).json({ error: "Amount and unit are required" });
      return;
    }

    if (unit !== "minutes" && unit !== "hours") {
      res
        .status(400)
        .json({ error: 'Unit must be either "minutes" or "hours"' });
      return;
    }

    if (typeof amount !== "number" || amount <= 0) {
      res.status(400).json({ error: "Amount must be a positive number" });
      return;
    }

    // Convert to hours
    const hours = convertToHours(amount, unit);

    // Prepare record
    const record = {
      hours,
      quality: quality || null,
      timestamp: new Date().toISOString(),
    };

    // Save to Firestore
    const docRef = await addDoc(collection(db, "sleeps"), record);

    const savedRecord: SleepRecord = {
      id: docRef.id,
      ...record,
    };

    res.status(201).json(savedRecord);
  } catch (error) {
    console.error("Error saving sleep:", error);
    res.status(500).json({ error: "Failed to save sleep record" });
  }
};

/**
 * Get latest sleep record
 * GET /api/sleep/latest
 */
export const getLatestSleep = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const q = query(
      collection(db, "sleeps"),
      orderBy("timestamp", "desc"),
      limit(1),
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      res.status(200).json(null);
      return;
    }

    const doc = snapshot.docs[0];
    const sleepRecord: SleepRecord = {
      id: doc.id,
      ...doc.data(),
    } as SleepRecord;

    res.status(200).json(sleepRecord);
  } catch (error) {
    console.error("Error getting latest sleep:", error);
    res.status(500).json({ error: "Failed to get latest sleep record" });
  }
};

/**
 * Get all sleep records
 * GET /api/sleep/all
 */
export const getAllSleep = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const q = query(collection(db, "sleeps"), orderBy("timestamp", "desc"));

    const snapshot = await getDocs(q);

    const sleepRecords: SleepRecord[] = snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        }) as SleepRecord,
    );

    res.status(200).json(sleepRecords);
  } catch (error) {
    console.error("Error getting all sleep records:", error);
    res.status(500).json({ error: "Failed to get sleep records" });
  }
};
