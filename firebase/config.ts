"use client";

import { getAnalytics } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCefmCrIWNnB65Q1JRgOHjeqhsLkouKtB8",
  authDomain: "fitnote-6e891.firebaseapp.com",
  projectId: "fitnote-6e891",
  storageBucket: "fitnote-6e891.firebasestorage.app",
  messagingSenderId: "935538888250",
  appId: "1:935538888250:web:bab7c8ad87d75a16c42f03",
  measurementId: "G-PLH1789YLX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Auth
export const auth = getAuth(app);

// Initialize Analytics (web only - React Native doesn't support Firebase Analytics web SDK)
// Lazy load analytics to avoid window is not defined error
let analyticsInstance: any = null;

if (Platform.OS === 'web' && typeof window !== 'undefined') {
  try {
    analyticsInstance = getAnalytics(app);
  } catch (error) {
    console.warn('Failed to initialize Firebase Analytics:', error);
  }
}

export const analytics = analyticsInstance;

export default app;
