# Walking API - Complete Guide

## Overview
The Walking API is a simple Node.js/Express backend for tracking walking fitness data. It stores all data in memory (no database required) and is perfect for student projects.

**Key Calculation:** 1 step = 0.762 meters

## Architecture

### In-Memory Storage
All walking data is stored in JavaScript arrays:
- `stepWalkingDB[]` - Stores step-based walking records
- `walkingDB[]` - Stores distance-based walking records

### Data Models

#### Step-Based Walking Record (Recommended)
```typescript
{
  id: number,                    // Auto-generated unique ID
  userId: string,                // User identifier (default: "default")
  steps: number,                 // Number of steps taken
  distance: number,              // Auto-calculated in kilometers
  timestamp: string,             // ISO timestamp when recorded
  createdAt: string              // When record was created
}
```

#### Distance-Based Walking Record
```typescript
{
  id: number,
  userId: string,
  distance: number,              // Direct distance input in km
  timestamp: string,
  duration?: number,             // Optional: minutes walked
  caloriesBurned?: number,       // Optional: calculated calories
  createdAt: string
}
```

---

## REST API Endpoints

### Step-Based Walking (Recommended for mobile app)

#### 1. Add Walking Record (from steps)
**POST** `/api/walking/steps/save`

Request body:
```json
{
  "steps": 5000,
  "userId": "user123"  // optional, defaults to "default"
}
```

Response (201 Created):
```json
{
  "success": true,
  "data": {
    "id": 1,
    "userId": "user123",
    "steps": 5000,
    "distance": 3.81,
    "timestamp": "2026-01-17T10:30:00.000Z",
    "createdAt": "2026-01-17T10:30:00.000Z"
  },
  "message": "Walking record saved! 5000 steps converted to 3.81 km"
}
```

#### 2. Get Total and Average Distance
**GET** `/api/walking/steps/stats?userId=user123`

Response:
```json
{
  "success": true,
  "stats": {
    "totalSteps": 15000,           // Total steps
    "totalDistance": 11.43,        // Total distance in km
    "totalRecords": 3,             // Number of records
    "averageSteps": 5000,          // Average steps per record
    "averageDistance": 3.81,       // Average distance per record
    "maxSteps": 8000,
    "minSteps": 3000,
    "maxDistance": 6.1,
    "minDistance": 2.29
  },
  "message": "Step-based walking statistics retrieved"
}
```

#### 3. Get All Walking Records
**GET** `/api/walking/steps?userId=user123`

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "userId": "user123",
      "steps": 5000,
      "distance": 3.81,
      "timestamp": "2026-01-17T10:30:00.000Z",
      "createdAt": "2026-01-17T10:30:00.000Z"
    },
    // ... more records
  ],
  "stats": {
    "totalSteps": 15000,
    "totalDistance": 11.43,
    "totalRecords": 3,
    "averageSteps": 5000,
    "averageDistance": 3.81
  },
  "count": 3
}
```

#### 4. Delete All Walking Records (Testing)
**DELETE** `/api/walking/steps/all?userId=user123`

Response:
```json
{
  "success": true,
  "message": "Deleted 3 step-based walking records"
}
```

---

### Distance-Based Walking

#### 1. Add Walking Record (Direct Distance)
**POST** `/api/walking`

Request body:
```json
{
  "distance": 5.5,               // in kilometers
  "userId": "user123",           // optional
  "duration": 45,                // optional: minutes
  "weight": 70                   // optional: kg (for calorie calc)
}
```

Response:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "userId": "user123",
    "distance": 5.5,
    "timestamp": "2026-01-17T10:30:00.000Z",
    "duration": 45,
    "caloriesBurned": 289,
    "createdAt": "2026-01-17T10:30:00.000Z"
  },
  "message": "Walking record saved successfully"
}
```

#### 2. Get Statistics
**GET** `/api/walking/stats?userId=user123`

Response:
```json
{
  "success": true,
  "stats": {
    "totalDistance": 16.5,
    "totalRecords": 3,
    "averageDistance": 5.5,
    "totalCalories": 868,
    "maxDistance": 6.2,
    "minDistance": 4.8
  },
  "message": "Walking statistics retrieved"
}
```

---

## Server Status

### Health Check
**GET** `/api/health`

Response:
```json
{
  "status": "ok",
  "message": "Server is running"
}
```

---

## How It Works: Step to Distance Calculation

### Formula
```
Distance (meters) = Steps × 0.762
Distance (km) = (Steps × 0.762) / 1000
```

### Examples
- 1,000 steps = 0.76 km
- 5,000 steps = 3.81 km
- 10,000 steps = 7.62 km

### Code Reference
Located in `backend/src/models/walkingTypes.ts`:
```typescript
export const AVERAGE_STRIDE_LENGTH = 0.000762; // in km
export const calculateDistanceFromSteps = (steps: number): number => {
  return Math.round((steps * AVERAGE_STRIDE_LENGTH) * 100) / 100;
};
```

---

## Running the Backend

### Install Dependencies
```bash
cd backend
npm install
```

### Start Development Server
```bash
npm run dev
```

The server will run on `http://localhost:3000`

### Build for Production
```bash
npm run build
npm start
```

---

## Important Notes for Students

1. **In-Memory Storage**: All data is lost when the server restarts. This is intentional for this project.

2. **User IDs**: If you don't provide `userId`, it defaults to `"default"`. Use different user IDs to track multiple users' data separately.

3. **Error Handling**: The API validates inputs and returns error responses with clear messages.

4. **CORS Enabled**: The backend allows requests from your mobile app frontend.

5. **Precision**: Distances are rounded to 2 decimal places for readability.

---

## Project Structure

```
backend/
├── src/
│   ├── server.ts              # Main Express app & server
│   ├── controllers/
│   │   └── walkingController.ts    # All walking API logic
│   ├── routes/
│   │   └── walkingRoutes.ts        # API endpoints definition
│   └── models/
│       └── walkingTypes.ts         # Data types & in-memory DB
├── package.json
├── tsconfig.json
└── nodemon.json               # Auto-restart on file changes
```

---

## Testing the API

### Using cURL
```bash
# Add walking data
curl -X POST http://localhost:3000/api/walking/steps/save \
  -H "Content-Type: application/json" \
  -d '{"steps": 5000, "userId": "student1"}'

# Get statistics
curl http://localhost:3000/api/walking/steps/stats?userId=student1

# Get all records
curl http://localhost:3000/api/walking/steps?userId=student1

# Delete all records
curl -X DELETE http://localhost:3000/api/walking/steps/all?userId=student1

# Health check
curl http://localhost:3000/api/health
```

### Using Postman
1. Create POST request to `http://localhost:3000/api/walking/steps/save`
2. Set body as JSON with `{"steps": 5000}`
3. Click Send
4. Check the response

---

## How to Integrate with Frontend

### Example from React Native/Expo
```typescript
// Send steps to backend
const addWalkingData = async (steps: number) => {
  try {
    const response = await fetch('http://localhost:3000/api/walking/steps/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ steps, userId: 'user123' })
    });
    const data = await response.json();
    console.log('Distance added:', data.data.distance, 'km');
  } catch (error) {
    console.error('Error:', error);
  }
};

// Get statistics
const getStats = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/walking/steps/stats?userId=user123');
    const data = await response.json();
    console.log('Total distance:', data.stats.totalDistance, 'km');
    console.log('Average distance:', data.stats.averageDistance, 'km');
  } catch (error) {
    console.error('Error:', error);
  }
};
```

---

## API Response Format

All responses follow this standard format:

**Success Response:**
```json
{
  "success": true,
  "data": { /* actual data */ },
  "message": "Operation description"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error description"
}
```

---

## Common Issues

### Port Already in Use
If you get "Port 3000 already in use":
```bash
# Kill the process using port 3000
# On Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Then restart the server
npm run dev
```

### CORS Error
If frontend can't connect, ensure:
1. Backend is running on `http://localhost:3000`
2. CORS is enabled (it is by default in server.ts)
3. Check firewall settings

### Steps Not Converting Correctly
Verify the calculation:
- 1 step = 0.762 meters = 0.000762 km
- 5000 steps = 5000 × 0.000762 = 3.81 km

---

## Summary

This backend provides a complete solution for tracking walking data:
- ✅ Simple in-memory storage (no database setup needed)
- ✅ Automatic distance calculation from steps (1 step = 0.762m)
- ✅ REST APIs for adding data and retrieving statistics
- ✅ User-friendly responses with detailed metrics
- ✅ Perfect for student projects and learning

Start the server, send some step data, and retrieve your walking statistics!
