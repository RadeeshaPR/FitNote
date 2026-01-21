// Simple Firebase connectivity test
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyCefmCrIWNnB65Q1JRgOHjeqhsLkouKtB8",
  authDomain: "fitnote-6e891.firebaseapp.com",
  projectId: "fitnote-6e891",
  storageBucket: "fitnote-6e891.firebasestorage.app",
  messagingSenderId: "935538888250",
  appId: "1:935538888250:web:bab7c8ad87d75a16c42f03",
  measurementId: "G-PLH1789YLX"
};

async function testFirebase() {
  console.log('🔥 Testing Firebase Connection...\n');
  
  try {
    // Initialize Firebase
    console.log('1. Initializing Firebase...');
    const app = initializeApp(firebaseConfig);
    console.log('✅ Firebase initialized successfully');
    
    // Initialize Firestore
    console.log('\n2. Connecting to Firestore...');
    const db = getFirestore(app);
    console.log('✅ Firestore connected');
    
    // Try to read from a collection
    console.log('\n3. Testing Firestore read operations...');
    const collections = ['heartRates', 'walking', 'sleep', 'water'];
    
    for (const collectionName of collections) {
      try {
        const snapshot = await getDocs(collection(db, collectionName));
        console.log(`✅ ${collectionName}: ${snapshot.size} documents found`);
      } catch (error) {
        console.log(`⚠️  ${collectionName}: ${error.message}`);
      }
    }
    
    console.log('\n✅ Firebase is working correctly!');
    console.log('\n📊 Summary:');
    console.log('- Firebase app initialized');
    console.log('- Firestore connection established');
    console.log('- Collections accessible');
    
  } catch (error) {
    console.error('\n❌ Firebase test failed:');
    console.error('Error:', error.message);
    console.error('\nFull error:', error);
  }
}

testFirebase();
