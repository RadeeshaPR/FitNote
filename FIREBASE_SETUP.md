# FitNote with Firebase Setup Guide

## Why Firebase?
- ✅ No backend server needed
- ✅ No localhost/network issues
- ✅ Built-in authentication
- ✅ Real-time database
- ✅ Free tier (Spark Plan)
- ✅ Works from anywhere
- ✅ Automatic scaling

## Setup Steps

### 1. Create Firebase Project

1. Go to https://console.firebase.google.com
2. Click "Add project"
3. Project name: **FitNote**
4. Disable Google Analytics (or enable if you want)
5. Click "Create project"

### 2. Enable Authentication

1. In Firebase Console → Build → Authentication
2. Click "Get started"
3. Enable "Email/Password" authentication
4. Click "Save"

### 3. Create Firestore Database

1. In Firebase Console → Build → Firestore Database
2. Click "Create database"
3. Start in **Production mode**
4. Choose location: closest to you
5. Click "Enable"

### 4. Set Firestore Rules

In Firestore → Rules tab, paste this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // User can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /healthRecords/{recordId} {
      allow read, write: if request.auth != null && 
                           resource.data.userId == request.auth.uid;
    }
    
    match /medicalRecords/{recordId} {
      allow read, write: if request.auth != null && 
                           resource.data.userId == request.auth.uid;
    }
  }
}
```

Click "Publish"

### 5. Get Firebase Config

1. In Project Settings (gear icon)
2. Scroll to "Your apps"
3. Click Web icon (</>) to add web app
4. Register app name: **FitNote**
5. Copy the firebaseConfig object

### 6. Install Firebase in Your App

```bash
cd E:\Projects\MAD\FitNote
npm install firebase
```

### 7. Add Firebase Config

Create `firebase/config.ts` with your config from step 5

### 8. Test Your App

No backend server needed! Just run:
```bash
npm start
```

## Data Structure

### Users Collection
```
users/{userId}
  - name: string
  - email: string
  - gender: string
  - age: number
  - height: number
  - weight: number
  - createdAt: timestamp
```

### Health Records Collection
```
healthRecords/{recordId}
  - userId: string
  - date: timestamp
  - heartRate: { value: number }
  - walking: { distance: number, steps: number }
  - sleep: { hours: number, quality: string }
  - water: { amount: number }
  - notes: string
```

## Benefits
- Works on all devices without configuration
- No firewall/network issues
- Automatic backups
- Scalable
- Secure

## Cost
- Free tier: 1GB storage, 50K reads/day, 20K writes/day
- Plenty for personal use!
