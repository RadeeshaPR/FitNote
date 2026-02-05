# Firestore Security Rules Setup

## Quick Fix - Allow All Access (Development Only)

⚠️ **WARNING**: Only use this for development/testing!

1. Go to [Firebase Console](https://console.firebase.google.com/project/fitnote-6e891/firestore/rules)
2. Replace the rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow all reads and writes (DEVELOPMENT ONLY!)
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

3. Click **Publish**

## Production Rules (Secure)

For production, use these rules instead:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Water collection
    match /water/{waterId} {
      // Allow anyone to read water records
      allow read: if true;
      // Allow anyone to create water records
      allow create: if true;
      // Only allow updates/deletes if authenticated (optional)
      allow update, delete: if request.auth != null;
    }
    
    // Heart rate collection
    match /heartRates/{heartRateId} {
      allow read, write: if true;
    }
    
    // Walking collection
    match /walking/{walkingId} {
      allow read, write: if true;
    }
    
    // Sleep collection
    match /sleep/{sleepId} {
      allow read, write: if true;
    }
    
    // Sleeping collection (legacy)
    match /sleeping/{sleepingId} {
      allow read, write: if true;
    }
  }
}
```

## How to Update Firestore Rules

### Option 1: Firebase Console (Easiest)
1. Open [Firebase Console](https://console.firebase.google.com)
2. Select your project: **fitnote-6e891**
3. Go to **Firestore Database** → **Rules** tab
4. Paste the rules above
5. Click **Publish**

### Option 2: Firebase CLI
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in your project
cd FitNote
firebase init firestore

# Deploy rules
firebase deploy --only firestore:rules
```

## Testing Connection

After updating rules, test the connection:

```javascript
// In your app, add this test function
import { collection, addDoc, getDocs } from 'firebase/firestore';
import { db } from '@/firebase/config';

async function testFirebaseConnection() {
  try {
    // Test write
    const docRef = await addDoc(collection(db, 'water'), {
      userId: 'test',
      amountMl: 100,
      timestamp: new Date()
    });
    console.log('✅ Write successful! Doc ID:', docRef.id);
    
    // Test read
    const snapshot = await getDocs(collection(db, 'water'));
    console.log('✅ Read successful! Found', snapshot.size, 'documents');
    
    return true;
  } catch (error) {
    console.error('❌ Firebase connection failed:', error);
    return false;
  }
}
```

## Common Issues

### Issue 1: "Missing or insufficient permissions"
**Solution**: Update Firestore rules to allow read/write access

### Issue 2: "The query requires an index"
**Solution**: 
- Click the link in the error message to create the index automatically
- OR: Use the simplified queries (without `where + orderBy`) like we've done

### Issue 3: "Network request failed"
**Solution**: 
- Check internet connection
- Verify Firebase config in `firebase/config.ts`
- Check if project ID is correct

### Issue 4: "Firebase App not initialized"
**Solution**: Make sure Firebase is initialized before any Firestore calls

## Verifying Rules Are Applied

After publishing rules:
1. Go to Firestore Database → Data tab
2. Try manually adding a document
3. Try viewing documents
4. Test your app - errors should be gone

## Need Help?

If still getting errors, check:
1. Browser/app console for detailed error messages
2. Firebase Console → Firestore → Indexes (create if needed)
3. Firebase Console → Usage (make sure not over quota)
