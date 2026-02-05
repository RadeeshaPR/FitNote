export interface HeartRateRecord {
  id: number;
  userId: string;
  bpm: number;
  analysis: {
    status: 'good' | 'bad' | 'neutral';
    category: string;
    message: string;
    bpm: number;
    timestamp: string;
  };
  createdAt: string;
}

// In-memory database (for simplicity)
export const heartRateDB: HeartRateRecord[] = [];
let idCounter = 1;

export const generateId = (): number => {
  return idCounter++;
};

export interface WaterRecord {
  id: number;
  userId: string;
  // stored in milliliters
  amountMl: number;
  createdAt: string;
}

// In-memory water database
export const waterDB: WaterRecord[] = [];
