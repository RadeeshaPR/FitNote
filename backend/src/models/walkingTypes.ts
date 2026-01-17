export interface WalkingRecord {
  id: number;
  userId: string;
  distance: number; // in kilometers
  timestamp: string;
  duration?: number; // in minutes (optional)
  caloriesBurned?: number; // optional calculation
  createdAt: string;
}

export interface StepBasedWalkingRecord {
  id: number;
  userId: string;
  steps: number; // number of steps
  distance: number; // calculated distance in kilometers
  timestamp: string;
  createdAt: string;
}

// In-memory database (for simplicity)
export const walkingDB: WalkingRecord[] = [];
export const stepWalkingDB: StepBasedWalkingRecord[] = [];
let idCounter = 1;

export const generateId = (): number => {
  return idCounter++;
};

// Average stride length in kilometers (approximately 30 inches or 0.762 meters)
export const AVERAGE_STRIDE_LENGTH = 0.000762;

// Helper function to calculate distance from steps
export const calculateDistanceFromSteps = (steps: number): number => {
  return Math.round((steps * AVERAGE_STRIDE_LENGTH) * 100) / 100; // in km, rounded to 2 decimals
};

// Helper function to calculate calories burned (rough estimate)
export const calculateCalories = (distance: number, weight: number = 70): number => {
  // Approximate formula: distance (km) * weight (kg) * 0.75 = calories
  return Math.round(distance * weight * 0.75);
};
