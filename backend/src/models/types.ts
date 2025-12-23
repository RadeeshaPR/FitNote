import mongoose, { Document, Schema } from 'mongoose';

// User Schema
export interface IUser extends Document {
  email: string;
  password: string;
  displayName?: string;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  height?: number;
  weight?: number;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    displayName: { type: String },
    age: { type: Number },
    gender: { type: String, enum: ['male', 'female', 'other'] },
    height: { type: Number },
    weight: { type: Number },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', userSchema);

// Heart Rate Schema
export interface IHeartRate extends Document {
  userId: mongoose.Types.ObjectId;
  bpm: number;
  timestamp: Date;
  activity?: string;
}

const heartRateSchema = new Schema<IHeartRate>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  bpm: { type: Number, required: true },
  activity: { type: String },
  timestamp: { type: Date, default: Date.now },
});

export const HeartRate = mongoose.model<IHeartRate>('HeartRate', heartRateSchema);

// Sleep Data Schema
export interface ISleep extends Document {
  userId: mongoose.Types.ObjectId;
  duration: number;
  quality: 'poor' | 'fair' | 'good' | 'excellent';
  startTime: Date;
  endTime: Date;
  timestamp: Date;
}

const sleepSchema = new Schema<ISleep>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  duration: { type: Number, required: true },
  quality: { type: String, enum: ['poor', 'fair', 'good', 'excellent'], required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  timestamp: { type: Date, default: Date.now },
});

export const Sleep = mongoose.model<ISleep>('Sleep', sleepSchema);

// Water Intake Schema
export interface IWater extends Document {
  userId: mongoose.Types.ObjectId;
  amount: number;
  timestamp: Date;
}

const waterSchema = new Schema<IWater>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now },
});

export const Water = mongoose.model<IWater>('Water', waterSchema);

// Walking Data Schema
export interface IWalking extends Document {
  userId: mongoose.Types.ObjectId;
  steps: number;
  distance: number;
  calories: number;
  duration: number;
  timestamp: Date;
}

const walkingSchema = new Schema<IWalking>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  steps: { type: Number, required: true },
  distance: { type: Number, required: true },
  calories: { type: Number, required: true },
  duration: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now },
});

export const Walking = mongoose.model<IWalking>('Walking', walkingSchema);

// Medical Record Schema
export interface IMedical extends Document {
  userId: mongoose.Types.ObjectId;
  type: 'medication' | 'diagnosis' | 'allergy' | 'vaccination' | 'other';
  title: string;
  description: string;
  date: Date;
  attachments?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const medicalSchema = new Schema<IMedical>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['medication', 'diagnosis', 'allergy', 'vaccination', 'other'],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    attachments: [{ type: String }],
  },
  { timestamps: true }
);

export const Medical = mongoose.model<IMedical>('Medical', medicalSchema);
