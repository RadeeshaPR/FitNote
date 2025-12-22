# FitNote Backend API

Backend server for FitNote health tracking app built with Node.js, Express, TypeScript, and Firebase.

## Features

- 🔐 Firebase Authentication
- 📊 Health data tracking (heart rate, sleep, water, walking, medical records)
- 🔒 Secure API with JWT token verification
- 📝 TypeScript for type safety
- 🗄️ Firestore database

## Setup

### Prerequisites

- Node.js 18+
- Firebase project with Firestore enabled
- Firebase service account credentials

### Installation

1. Install dependencies:
```bash
cd backend
npm install
```

2. Configure Firebase:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project or use existing
   - Enable Firestore Database
   - Go to Project Settings > Service Accounts
   - Generate new private key (downloads JSON file)

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your Firebase credentials:
```env
PORT=3000
NODE_ENV=development

FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your-service-account@your-project-id.iam.gserviceaccount.com

ALLOWED_ORIGINS=http://localhost:8081,exp://192.168.1.100:8081
```

### Running the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production build:
```bash
npm run build
npm start
```

## API Endpoints

### Authentication
All endpoints (except health check) require Firebase ID token in Authorization header:
```
Authorization: Bearer <firebase-id-token>
```

### User Endpoints

- `POST /api/users/profile` - Create user profile
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

### Heart Rate Endpoints

- `POST /api/heart-rate` - Add heart rate data
- `GET /api/heart-rate` - Get heart rate history

### Sleep Endpoints

- `POST /api/sleep` - Add sleep data
- `GET /api/sleep` - Get sleep history

### Water Intake Endpoints

- `POST /api/water` - Add water intake
- `GET /api/water` - Get water intake history
- `GET /api/water/today` - Get today's total water intake

### Walking Endpoints

- `POST /api/walking` - Add walking/steps data
- `GET /api/walking` - Get walking history

### Medical Records Endpoints

- `POST /api/medical` - Add medical record
- `GET /api/medical` - Get medical records
- `PUT /api/medical/:id` - Update medical record
- `DELETE /api/medical/:id` - Delete medical record

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── firebase.ts          # Firebase configuration
│   ├── controllers/
│   │   ├── userController.ts    # User logic
│   │   ├── heartRateController.ts
│   │   ├── sleepController.ts
│   │   ├── waterController.ts
│   │   ├── walkingController.ts
│   │   └── medicalController.ts
│   ├── middleware/
│   │   └── auth.ts              # JWT verification
│   ├── models/
│   │   └── types.ts             # TypeScript interfaces
│   ├── routes/
│   │   ├── userRoutes.ts
│   │   ├── heartRateRoutes.ts
│   │   ├── sleepRoutes.ts
│   │   ├── waterRoutes.ts
│   │   ├── walkingRoutes.ts
│   │   └── medicalRoutes.ts
│   └── server.ts                # Main server file
├── .env                          # Environment variables
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Firestore Collections

- `users` - User profiles
- `heartRates` - Heart rate measurements
- `sleepData` - Sleep records
- `waterIntake` - Water consumption logs
- `walkingData` - Steps and walking activity
- `medicalRecords` - Medical history

## Next Steps

1. Set up Firebase Authentication in your React Native app
2. Install `firebase` package in frontend
3. Implement authentication flow
4. Make API calls with user's ID token
5. Add data validation with express-validator
6. Implement error handling and logging
7. Add unit tests

## License

MIT
