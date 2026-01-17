# Walking API - Quick Start Guide

## 30-Second Setup

### 1. Start Backend Server
```bash
cd backend
npm install  # Only needed first time
npm run dev
```

You should see:
```
🚀 Server is running on http://localhost:3000
🚶 Walking API available at http://localhost:3000/api/walking
```

### 2. Test the API (in another terminal)
```bash
node backend/test-walking.js
```

---

## Core Features

### ✅ What the API Does

**1. Receives steps from your mobile app**
```bash
curl -X POST http://localhost:3000/api/walking/steps/save \
  -H "Content-Type: application/json" \
  -d '{"steps": 5000, "userId": "user1"}'
```

**2. Calculates distance automatically**
- 1 step = 0.762 meters
- 5000 steps = 3.81 km

**3. Provides statistics**
```bash
curl http://localhost:3000/api/walking/steps/stats?userId=user1
```

Response shows:
- ✓ Total distance walked
- ✓ Average distance per record
- ✓ Total steps
- ✓ Min/max distances

---

## API Endpoints (3 Main Ones)

### 1️⃣ Add Walking Data
```
POST /api/walking/steps/save
```
Send: `{"steps": 5000, "userId": "user1"}`
Returns: ID, calculated distance, timestamp

### 2️⃣ Get Total Distance
```
GET /api/walking/steps/stats?userId=user1
```
Returns: Total distance, average distance, totals

### 3️⃣ Get All Records
```
GET /api/walking/steps?userId=user1
```
Returns: All walking records with detailed stats

---

## Usage Example (JavaScript/React Native)

```javascript
// Add steps
const response = await fetch('http://localhost:3000/api/walking/steps/save', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ steps: 5000, userId: 'user1' })
});
const data = await response.json();
console.log(`Distance: ${data.data.distance} km`);

// Get stats
const statsResponse = await fetch('http://localhost:3000/api/walking/steps/stats?userId=user1');
const stats = await statsResponse.json();
console.log(`Total: ${stats.stats.totalDistance} km`);
console.log(`Average: ${stats.stats.averageDistance} km`);
```

---

## In-Memory Database

Data is stored in arrays:
- **stepWalkingDB[]** - All step records
- **walkingDB[]** - All distance records

```
stepWalkingDB = [
  { id: 1, userId: "user1", steps: 5000, distance: 3.81, ... },
  { id: 2, userId: "user1", steps: 8000, distance: 6.1, ... },
  { id: 3, userId: "user2", steps: 3000, distance: 2.29, ... }
]
```

Data persists while server is running, resets when restarted.

---

## Project Structure

```
backend/
├── src/
│   ├── server.ts                    # Main app (Express setup)
│   ├── controllers/
│   │   └── walkingController.ts     # All the business logic ⭐
│   ├── routes/
│   │   └── walkingRoutes.ts         # API endpoints
│   └── models/
│       └── walkingTypes.ts          # Data structures & in-memory DB
├── package.json                     # Dependencies
└── test-walking.js                  # Test file
```

**Key file:** `src/controllers/walkingController.ts` - Contains all the logic!

---

## Step-to-Distance Calculation

### Code Location
`backend/src/models/walkingTypes.ts`

```typescript
export const AVERAGE_STRIDE_LENGTH = 0.000762; // km per step

export const calculateDistanceFromSteps = (steps: number): number => {
  return Math.round((steps * AVERAGE_STRIDE_LENGTH) * 100) / 100;
};
```

### Formula Breakdown
```
1 step = 0.762 meters = 0.000762 km
Distance (km) = steps × 0.000762

Examples:
- 1,000 steps = 0.76 km
- 5,000 steps = 3.81 km
- 10,000 steps = 7.62 km
```

---

## Response Format

### Success Response ✅
```json
{
  "success": true,
  "data": { /* your data */ },
  "message": "Operation successful"
}
```

### Error Response ❌
```json
{
  "success": false,
  "error": "Steps must be greater than 0"
}
```

---

## Testing Guide

### Using Terminal (cURL)
```bash
# Add data
curl -X POST http://localhost:3000/api/walking/steps/save \
  -H "Content-Type: application/json" \
  -d '{"steps": 5000}'

# Get stats
curl "http://localhost:3000/api/walking/steps/stats"

# Delete all
curl -X DELETE "http://localhost:3000/api/walking/steps/all"
```

### Using Node.js Test File
```bash
node backend/test-walking.js
```

### Using Postman
1. **POST** `http://localhost:3000/api/walking/steps/save`
2. Body → JSON → `{"steps": 5000}`
3. Send

---

## Common Calculations

### Average Distance Formula
```
Average = Total Distance ÷ Number of Records
Example: 15 km ÷ 3 records = 5 km average
```

### Total Distance From Steps
```
Total Distance = Sum of all calculated distances
OR
Total Distance = (Total Steps × 0.762m) ÷ 1000
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| **Port 3000 in use** | Kill process: `netstat -ano \| findstr :3000` then `taskkill /PID <PID> /F` |
| **Backend won't start** | Run `npm install` in backend folder first |
| **CORS error** | CORS is enabled by default, check your API URL |
| **Steps not calculating** | Verify: 5000 × 0.000762 = 3.81 km |
| **No data returned** | Make sure you use same `userId` for queries |

---

## Key Points for Students

✅ **No Database** - Data stored in memory (arrays)
✅ **1 Step = 0.762m** - Used for all calculations
✅ **User IDs** - Separate data for different users
✅ **RESTful API** - Standard GET/POST/DELETE
✅ **Error Handling** - Clear error messages
✅ **Easy to Understand** - All code is commented

---

## What to Learn From This Code

1. **Express.js Basics** - Creating routes and handlers
2. **REST API Design** - GET, POST, DELETE endpoints
3. **In-Memory Storage** - Using arrays for data
4. **Error Handling** - Validation and error responses
5. **TypeScript** - Type safety in Node.js
6. **Controllers & Routes** - Organizing API code

---

## Next Steps

1. ✅ Understand the in-memory storage concept
2. ✅ Test all API endpoints
3. ✅ Connect your mobile app frontend
4. ✅ Verify step-to-distance calculations
5. ✅ Deploy to production (optional)

---

## Need More Help?

📚 See **WALKING_API_GUIDE.md** for detailed API documentation
🧪 Run **test-walking.js** to see all endpoints in action
💻 Check **src/controllers/walkingController.ts** for implementation

Good luck with your MAD Project! 🎓
