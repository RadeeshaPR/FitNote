export interface User {
  uid: string;
  email: string;
  displayName?: string;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  height?: number; // in cm
  weight?: number; // in kg
  createdAt: Date;
  updatedAt: Date;
}

export interface HeartRateData {
  id: string;
  userId: string;
  bpm: number;
  timestamp: Date;
  activity?: string;
}

export interface SleepData {
  id: string;
  userId: string;
  duration: number; // in hours
  quality: 'poor' | 'fair' | 'good' | 'excellent';
  startTime: Date;
  endTime: Date;
  timestamp: Date;
}

export interface WaterIntake {
  id: string;
  userId: string;
  amount: number; // in ml
  timestamp: Date;
}

export interface WalkingData {
  id: string;
  userId: string;
  steps: number;
  distance: number; // in meters
  calories: number;
  duration: number; // in minutes
  timestamp: Date;
}

export interface MedicalRecord {
  id: string;
  userId: string;
  type: 'medication' | 'diagnosis' | 'allergy' | 'vaccination' | 'other';
  title: string;
  description: string;
  date: Date;
  attachments?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface HealthMetrics {
  userId: string;
  date: Date;
  heartRate?: number;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  bloodSugar?: number;
  weight?: number;
  bmi?: number;
}
