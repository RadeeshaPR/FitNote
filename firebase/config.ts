// Firebase Configuration
// Replace with your actual Firebase config from Firebase Console

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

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

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
