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

export interface WaterIntakeRecord {
  id: number;
  userId: string;
  amountMl: number;
  createdAt: string;
}

// In-memory database for water intake
export const waterDB: WaterIntakeRecord[] = [];
let waterIdCounter = 1;

export const generateWaterId = (): number => {
  return waterIdCounter++;
};
