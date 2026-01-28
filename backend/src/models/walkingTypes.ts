export interface WalkingRecord {
  id: string;
  userId: string;
  steps: number;
  distanceKm: number;
  goalKm: number;
  completed: boolean;
  createdAt: string;
}

export const walkingDB: WalkingRecord[] = [];

export const generateId = (): string =>
  Math.random().toString(36).substring(2, 10);
