export interface HeartRateRecord {
  id: number;
  userId: string;
  bpm: number;
  analysis: {
    status: "good" | "bad" | "neutral";
    category: string;
    message: string;
    bpm: number;
    timestamp: string;
  };
  createdAt: string;
}

export interface SleepRecord {
  id?: string;
  hours: number;
  quality?: string;
  timestamp: string;
}

// In-memory database (for simplicity)
export const heartRateDB: HeartRateRecord[] = [];
let idCounter = 1;

export const generateId = (): number => {
  return idCounter++;
};
