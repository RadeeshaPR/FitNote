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

// Only initialize Firebase on client side
let app: any = null;
let db: any = null;
let auth: any = null;
let analytics: any = null;

if (typeof window !== 'undefined' || Platform.OS === 'ios' || Platform.OS === 'android') {
  // Initialize Firebase
  app = initializeApp(firebaseConfig);

  // Initialize Firestore
  db = getFirestore(app);

  // Initialize Auth
  auth = getAuth(app);

  // Initialize Analytics (web only - React Native doesn't support Firebase Analytics web SDK)
  analytics = (typeof window !== 'undefined' && Platform.OS === 'web') ? getAnalytics(app) : null;
}

export { analytics, auth, db };
export default app;
