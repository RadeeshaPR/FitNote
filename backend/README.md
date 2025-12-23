# FitNote Backend API

Backend server for FitNote health tracking app built with Node.js, Express, TypeScript, and MongoDB.

## Features

- 🔐 JWT Authentication (register/login)
- 📊 Health data tracking (heart rate, sleep, water, walking, medical records)
- 🗄️ MongoDB database with Mongoose ODM
- 🔒 Secure API with JWT token verification
- 📝 TypeScript for type safety

## Tech Stack

- **Node.js** + **Express** - Server framework
- **MongoDB** + **Mongoose** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **TypeScript** - Type safety

## Setup

### Prerequisites

- Node.js 18+
- MongoDB (local or MongoDB Atlas)

### Installation

1. Install dependencies:
```bash
cd backend
npm install
```

2. Set up environment variables:
Edit `.env` file:
```env
PORT=3000
NODE_ENV=development

# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/fitnote

# For MongoDB Atlas (cloud - recommended):
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fitnote

JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=7d

ALLOWED_ORIGINS=http://localhost:8081,exp://192.168.1.100:8081
```

### MongoDB Setup Options

#### Option 1: Local MongoDB (Development)
1. Install MongoDB: [Download MongoDB](https://www.mongodb.com/try/download/community)
2. Start MongoDB service
3. Use: `MONGODB_URI=mongodb://localhost:27017/fitnote`

#### Option 2: MongoDB Atlas (Cloud - Recommended)
1. Create free account: [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster (free tier M0)
3. Create database user
4. Whitelist your IP (0.0.0.0/0 for development)
5. Get connection string
6. Update `.env` with your connection string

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

Server will start at `http://localhost:3000`

## API Endpoints

### Authentication (No token required)

- `POST /api/auth/register` - Register new user
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "displayName": "John Doe"
  }
  ```

- `POST /api/auth/login` - Login user
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```

### Protected Endpoints

All endpoints below require JWT token in Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### User Endpoints

- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

### Heart Rate Endpoints

- `POST /api/heart-rate` - Add heart rate data
- `GET /api/heart-rate` - Get heart rate history
  - Query params: `?startDate=2024-01-01&endDate=2024-12-31&limit=100`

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
  - Query param: `?type=medication` (optional filter)
- `PUT /api/medical/:id` - Update medical record
- `DELETE /api/medical/:id` - Delete medical record

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.ts          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.ts    # Register/Login
│   │   ├── userController.ts    # User profile
│   │   ├── heartRateController.ts
│   │   ├── sleepController.ts
│   │   ├── waterController.ts
│   │   ├── walkingController.ts
│   │   └── medicalController.ts
│   ├── middleware/
│   │   └── auth.ts              # JWT verification
│   ├── models/
│   │   └── types.ts             # Mongoose schemas
│   ├── routes/
│   │   ├── authRoutes.ts
│   │   ├── userRoutes.ts
│   │   ├── heartRateRoutes.ts
│   │   ├── sleepRoutes.ts
│   │   ├── waterRoutes.ts
│   │   ├── walkingRoutes.ts
│   │   └── medicalRoutes.ts
│   ├── utils/
│   │   └── jwt.ts               # JWT utilities
│   └── server.ts                # Main server file
├── .env                          # Environment variables
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Database Collections

- `users` - User profiles and authentication
- `heartrates` - Heart rate measurements
- `sleeps` - Sleep records
- `waters` - Water consumption logs
- `walkings` - Steps and walking activity
- `medicals` - Medical history

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","displayName":"Test User"}'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### Get Profile (use token from login)
```bash
curl http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Next Steps

1. Set up MongoDB (local or Atlas)
2. Update .env with your MongoDB URI
3. Run `npm run dev` to start server
4. Test authentication endpoints
5. Integrate with React Native frontend

## License

MIT
