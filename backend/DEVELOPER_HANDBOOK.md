# Walking API - Developer Handbook

## Table of Contents
1. [Troubleshooting](#troubleshooting)
2. [How It Works](#how-it-works)
3. [Code Explanation](#code-explanation)
4. [Common Mistakes](#common-mistakes)
5. [Advanced Topics](#advanced-topics)
6. [Performance Tips](#performance-tips)

---

## Troubleshooting

### Issue: "Cannot find module 'express'"
**Cause:** Dependencies not installed

**Solution:**
```bash
cd backend
npm install
```

---

### Issue: "Port 3000 is already in use"
**Cause:** Another process is using port 3000

**Solution:**
```bash
# Find the process using port 3000
netstat -ano | findstr :3000

# Kill it (replace <PID> with the actual number)
taskkill /PID <PID> /F

# Then restart backend
npm run dev
```

**Alternative:** Use a different port by setting environment variable:
```bash
PORT=3001 npm run dev
```

---

### Issue: "CORS error" in mobile app
**Cause:** Frontend can't connect to backend

**Solution:**
1. Verify backend is running: `curl http://localhost:3000/api/health`
2. Check frontend URL is correct (not `localhost` from mobile device)
3. Use actual IP address: `http://<your-ip>:3000`

**Get your IP (Windows):**
```bash
ipconfig
# Look for IPv4 Address (e.g., 192.168.x.x)
```

---

### Issue: "Steps not calculating correctly"
**Cause:** Wrong formula or data type

**Solution:**
Verify calculation:
```javascript
// Correct formula
distance = steps × 0.000762  // in km
// Example: 5000 × 0.000762 = 3.81

// Common mistakes:
distance = steps × 0.762    // ❌ This gives meters, not km!
distance = steps / 1000     // ❌ This is wrong!
```

---

### Issue: "Database returns empty even after adding data"
**Cause:** Different user IDs or server restarted

**Solution:**
```javascript
// Make sure you use same userId for queries
// Adding data:
{ steps: 5000, userId: "user1" }

// Getting stats (must match):
GET /api/walking/steps/stats?userId=user1  ✓

// This won't work (different user):
GET /api/walking/steps/stats?userId=user2  ❌
```

---

### Issue: "Negative or zero steps accepted"
**Cause:** Input validation issue

**Solution:**
Verify the controller validates:
```typescript
if (steps <= 0) {
  return res.status(400).json({
    success: false,
    error: 'Steps must be greater than 0'
  });
}
```

---

## How It Works

### Request Flow in 5 Steps

```
1. Frontend sends: POST /api/walking/steps/save { "steps": 5000 }
                                    ↓
2. Router receives: walkingRoutes.ts
                                    ↓
3. Controller executes: saveWalkingFromSteps()
                                    ↓
4. Model updates: stepWalkingDB array
                                    ↓
5. Response sent: { success: true, data: {...} }
```

---

### Data Validation Process

```
Incoming Request: { steps: 5000, userId: "user1" }
                            ↓
Check 1: Is 'steps' provided?
    ❌ No → Error: "Steps is required"
    ✓ Yes → Continue
                            ↓
Check 2: Is 'steps' a number?
    ❌ No → Error: "Steps must be a number"
    ✓ Yes → Continue
                            ↓
Check 3: Is steps > 0?
    ❌ No → Error: "Steps must be greater than 0"
    ✓ Yes → Continue
                            ↓
All validations passed! ✓
Process the request
```

---

## Code Explanation

### Key Function: calculateDistanceFromSteps()

**Location:** `backend/src/models/walkingTypes.ts`

```typescript
// The constant
export const AVERAGE_STRIDE_LENGTH = 0.000762; // km per step

// The calculation function
export const calculateDistanceFromSteps = (steps: number): number => {
  return Math.round((steps * AVERAGE_STRIDE_LENGTH) * 100) / 100;
};
```

**How it works:**

1. **Input:** `steps = 5000`

2. **Multiply by stride:** `5000 * 0.000762 = 3.81`

3. **Round to 2 decimals:**
   - Multiply by 100: `3.81 * 100 = 381`
   - Round: `Math.round(381) = 381`
   - Divide by 100: `381 / 100 = 3.81`

4. **Output:** `3.81` (km)

---

### Key Function: getStepWalkingStats()

**Location:** `backend/src/controllers/walkingController.ts`

```typescript
export const getStepWalkingStats = (req: Request, res: Response) => {
  // 1. Get userId from query parameter (default: "default")
  const { userId = 'default' } = req.query;
  
  // 2. Filter records for this user
  const records = stepWalkingDB.filter(record => record.userId === userId);
  
  // 3. If no records, return empty stats
  if (records.length === 0) {
    return res.status(200).json({
      success: true,
      stats: { totalSteps: 0, totalDistance: 0, ... }
    });
  }
  
  // 4. Calculate totals
  const totalSteps = records.reduce((sum, r) => sum + r.steps, 0);
  const totalDistance = records.reduce((sum, r) => sum + r.distance, 0);
  
  // 5. Extract individual values
  const steps = records.map(r => r.steps);      // [5000, 8000, 6500]
  const distances = records.map(r => r.distance); // [3.81, 6.10, 4.95]
  
  // 6. Calculate statistics
  res.status(200).json({
    success: true,
    stats: {
      totalSteps: totalSteps,
      totalDistance: Math.round(totalDistance * 100) / 100,
      totalRecords: records.length,
      averageSteps: Math.round(totalSteps / records.length),
      averageDistance: Math.round((totalDistance / records.length) * 100) / 100,
      maxSteps: Math.max(...steps),
      minSteps: Math.min(...steps),
      maxDistance: Math.max(...distances),
      minDistance: Math.min(...distances)
    }
  });
};
```

**Example Walkthrough:**

```
Input: GET /api/walking/steps/stats?userId=user1

Database (stepWalkingDB):
[
  { id: 1, userId: "user1", steps: 5000, distance: 3.81 },
  { id: 2, userId: "user1", steps: 8000, distance: 6.10 },
  { id: 3, userId: "user1", steps: 6500, distance: 4.95 }
]

Processing:
1. Extract userId: "user1"
2. Filter records: Found 3 records
3. Calculate totalSteps: 5000 + 8000 + 6500 = 19500
4. Calculate totalDistance: 3.81 + 6.10 + 4.95 = 14.86
5. Calculate averageSteps: 19500 / 3 = 6500
6. Calculate averageDistance: 14.86 / 3 = 4.95

Output:
{
  "success": true,
  "stats": {
    "totalSteps": 19500,
    "totalDistance": 14.86,
    "totalRecords": 3,
    "averageSteps": 6500,
    "averageDistance": 4.95,
    "maxSteps": 8000,
    "minSteps": 5000,
    "maxDistance": 6.10,
    "minDistance": 3.81
  }
}
```

---

## Common Mistakes

### ❌ Mistake 1: Wrong Stride Length
```typescript
// WRONG
export const AVERAGE_STRIDE_LENGTH = 0.762; // This is meters, not km!

// CORRECT
export const AVERAGE_STRIDE_LENGTH = 0.000762; // In kilometers
```

**Impact:** Results will be 1000x too large!
- Wrong: 5000 steps = 3810 km 😱
- Correct: 5000 steps = 3.81 km ✓

---

### ❌ Mistake 2: Forgetting to Convert Strings
```typescript
// WRONG
const response = await fetch('/api/walking/steps/save', {
  body: JSON.stringify({
    steps: "5000",  // String, not number!
    userId: "user1"
  })
});

// CORRECT
const response = await fetch('/api/walking/steps/save', {
  body: JSON.stringify({
    steps: 5000,    // Number
    userId: "user1"
  })
});
```

---

### ❌ Mistake 3: Not Checking Response Success
```typescript
// WRONG
const response = await fetch('/api/walking/steps/save', {...});
const data = await response.json();
console.log(data.data.distance);  // Might crash if error!

// CORRECT
const response = await fetch('/api/walking/steps/save', {...});
const data = await response.json();
if (data.success) {
  console.log(data.data.distance);
} else {
  console.error('Error:', data.error);
}
```

---

### ❌ Mistake 4: Hardcoding localhost
```typescript
// WRONG - won't work from mobile device!
const url = 'http://localhost:3000/api/walking/steps/save';

// CORRECT - use actual IP address
const url = 'http://192.168.1.100:3000/api/walking/steps/save';
```

---

### ❌ Mistake 5: Using Wrong userId
```typescript
// Send with userId "alice"
POST { steps: 5000, userId: "alice" }

// Query with userId "alice" - ✓ Works
GET /stats?userId=alice

// Query with userId "bob" - ❌ Returns empty!
GET /stats?userId=bob
```

---

## Advanced Topics

### Topic 1: Adding User Authentication (Future)
```typescript
// Currently: userId in request body
{ steps: 5000, userId: "user1" }

// Future: Get from auth token
const userId = req.user.id;  // From JWT token
```

---

### Topic 2: Persisting Data to Database
```typescript
// Current: In-memory arrays
stepWalkingDB.push(record);

// Future: Save to database
await db.collection('walking').insertOne(record);
```

---

### Topic 3: Caching Statistics
```typescript
// Current: Calculate every time
totalDistance = records.reduce((sum, r) => sum + r.distance, 0);

// Future: Cache the result
const cache = { userId: "user1", stats: {...}, timestamp: Date.now() };
```

---

### Topic 4: Adding Pagination
```typescript
// Current: Return all records
GET /api/walking/steps

// Future: Limit results
GET /api/walking/steps?page=1&limit=10
```

---

## Performance Tips

### Tip 1: Limit Request Body Size
```typescript
app.use(express.json({ limit: '1mb' })); // Prevent large uploads
```

---

### Tip 2: Cache Frequently Accessed Stats
```typescript
const statsCache = new Map();

function getStats(userId) {
  if (statsCache.has(userId)) {
    return statsCache.get(userId);
  }
  // ... calculate and cache
  statsCache.set(userId, stats);
  return stats;
}
```

---

### Tip 3: Use Query Indexes (When Using Real DB)
```sql
-- Create index for faster queries
CREATE INDEX idx_userId ON walking_records(userId);
CREATE INDEX idx_timestamp ON walking_records(timestamp);
```

---

### Tip 4: Monitor Memory Usage
```bash
# Check Node.js memory usage
node --max-old-space-size=2048 dist/server.js
```

---

## Testing Checklist

Use this checklist to verify your implementation:

```
✓ Server starts without errors
✓ Health endpoint responds (GET /api/health)
✓ Can add walking data (POST /api/walking/steps/save)
✓ Steps are positive numbers only
✓ Distance calculated correctly (steps × 0.000762)
✓ Distance rounded to 2 decimals
✓ Can retrieve statistics (GET /api/walking/steps/stats)
✓ Total distance is sum of all distances
✓ Average distance is total / count
✓ Multiple users have separate data
✓ Can delete all records (DELETE /api/walking/steps/all)
✓ Error messages are clear and helpful
✓ Responses follow standard format
✓ CORS is enabled
✓ TypeScript compiles without errors
```

---

## Debugging Commands

### View Server Logs
```bash
npm run dev
# You'll see all requests logged
```

### Test Individual Endpoints
```bash
# Health check
curl http://localhost:3000/api/health

# Add data
curl -X POST http://localhost:3000/api/walking/steps/save \
  -H "Content-Type: application/json" \
  -d '{"steps": 5000}'

# Get stats
curl "http://localhost:3000/api/walking/steps/stats"

# View all data
curl "http://localhost:3000/api/walking/steps"

# Delete all data
curl -X DELETE "http://localhost:3000/api/walking/steps/all"
```

---

## Understanding Array Methods Used

### filter() - Filter records by user
```typescript
const userRecords = stepWalkingDB.filter(record => record.userId === userId);
// Returns only records where userId matches
```

### reduce() - Sum all distances
```typescript
const totalDistance = records.reduce((sum, r) => sum + r.distance, 0);
// Starts with sum=0, adds each distance
// Example: 0 + 3.81 + 6.10 + 4.95 = 14.86
```

### map() - Extract distances
```typescript
const distances = records.map(r => r.distance);
// Returns: [3.81, 6.10, 4.95]
```

### Math.max() - Find maximum
```typescript
const maxDistance = Math.max(...distances);
// Spread operator ... unpacks array
// Returns: 6.10
```

### Math.round() - Round to decimals
```typescript
Math.round((value * 100)) / 100;
// Multiply by 100, round, divide by 100
// Example: 4.956 → 495.6 → 496 → 4.96
```

---

## Key Takeaways

1. **Backend Structure:** Routes → Controller → Model → Storage
2. **Calculation:** Steps × 0.000762 = Distance in km
3. **Storage:** Simple JavaScript arrays
4. **Statistics:** Sum and divide arrays
5. **Error Handling:** Validate inputs before processing
6. **Response Format:** Always include success flag

---

## Resources

- **ExpressJS Docs:** https://expressjs.com/
- **TypeScript Docs:** https://www.typescriptlang.org/
- **RESTful API Guide:** https://restfulapi.net/
- **Node.js Docs:** https://nodejs.org/en/docs/

---

## Questions? Check These Files

| Problem | Check This File |
|---------|-----------------|
| How to use API? | `WALKING_API_GUIDE.md` |
| Quick start? | `QUICK_START.md` |
| Architecture? | `ARCHITECTURE.md` |
| Test examples? | `test-walking.js` |
| Implementation? | `src/controllers/walkingController.ts` |
| Data types? | `src/models/walkingTypes.ts` |

Good luck! 🚀
