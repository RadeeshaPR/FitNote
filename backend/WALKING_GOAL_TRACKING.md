# Walking Goal Tracking Implementation

## Overview
This implementation adds real-time walking distance tracking to the FitNote backend. Users can set distance goals (500m, 750m, 1000m, or custom) and the system tracks progress, automatically detecting when the goal is completed.

## Architecture

### Data Structure
Located in `src/models/walkingTypes.ts`:

```typescript
interface WalkingGoal {
  id: string;              // Unique goal identifier
  userId: string;          // User who created the goal
  targetDistance: number;  // Goal distance in meters
  currentDistance: number; // Current distance traveled in meters
  isTracking: boolean;     // Currently tracking this goal
  isCompleted: boolean;    // Goal completed
  startTime: string;       // When goal was started
  completedAt?: string;    // When goal was completed (optional)
  createdAt: string;       // When goal was created
}
```

### Database
- In-memory storage: `walkingGoalsDB: WalkingGoal[]`
- Counter: `goalIdCounter` for unique ID generation
- Function: `generateGoalId()` creates unique IDs with timestamp

### Conversion Utilities
- `metersToKm(meters)` - Convert meters to kilometers (rounded to 2 decimals)
- `kmToMeters(km)` - Convert kilometers to meters

## API Endpoints

### 1. Start Walking Goal
**POST** `/api/walking/goals/start`

**Request Body:**
```json
{
  "userId": "user123",           // Optional, defaults to 'default'
  "targetDistance": 1000         // Distance in meters
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "goal_1_1705000000000",
    "userId": "user123",
    "targetDistance": 1000,
    "currentDistance": 0,
    "isTracking": true,
    "isCompleted": false,
    "startTime": "2024-01-26T10:00:00.000Z",
    "createdAt": "2024-01-26T10:00:00.000Z"
  },
  "message": "Walking goal started! Target: 1 km"
}
```

**Error Cases:**
- Invalid/missing `targetDistance`: 400 Bad Request
- `targetDistance <= 0`: 400 Bad Request
- User already has active goal: 400 Bad Request

---

### 2. Update Walking Goal Progress
**PUT** `/api/walking/goals/update`

Called every few seconds from the frontend as distance updates.

**Request Body:**
```json
{
  "userId": "user123",           // Optional, defaults to 'default'
  "goalId": "goal_1_1705000000000",
  "currentDistance": 500         // Current distance in meters
}
```

**Response (200 OK) - In Progress:**
```json
{
  "success": true,
  "data": {
    "id": "goal_1_1705000000000",
    "userId": "user123",
    "targetDistance": 1000,
    "currentDistance": 500,
    "isTracking": true,
    "isCompleted": false,
    "startTime": "2024-01-26T10:00:00.000Z",
    "createdAt": "2024-01-26T10:00:00.000Z"
  },
  "isCompleted": false,
  "progressPercentage": 50,
  "message": "Progress: 0.5 km / 1 km"
}
```

**Response (200 OK) - Goal Completed:**
```json
{
  "success": true,
  "data": {
    "id": "goal_1_1705000000000",
    "userId": "user123",
    "targetDistance": 1000,
    "currentDistance": 1000,
    "isTracking": false,
    "isCompleted": true,
    "startTime": "2024-01-26T10:00:00.000Z",
    "completedAt": "2024-01-26T10:05:00.000Z",
    "createdAt": "2024-01-26T10:00:00.000Z"
  },
  "isCompleted": true,
  "progressPercentage": 100,
  "message": "Congratulations! Target distance completed 🎉"
}
```

**Completion Logic:**
- Automatically checks `if (currentDistance >= targetDistance)`
- Sets `isCompleted = true` and `isTracking = false`
- Records `completedAt` timestamp
- Returns success message

---

### 3. Get Active Walking Goal
**GET** `/api/walking/goals/active`

**Query Parameters:**
```
?userId=user123    // Optional, defaults to 'default'
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "goal_1_1705000000000",
    "userId": "user123",
    "targetDistance": 1000,
    "currentDistance": 750,
    "isTracking": true,
    "isCompleted": false,
    "startTime": "2024-01-26T10:00:00.000Z",
    "createdAt": "2024-01-26T10:00:00.000Z"
  },
  "progressPercentage": 75,
  "message": "Active goal retrieved"
}
```

**Response (404 Not Found):**
```json
{
  "success": false,
  "error": "No active walking goal found"
}
```

---

### 4. Get All Walking Goals
**GET** `/api/walking/goals`

**Query Parameters:**
```
?userId=user123    // Optional, defaults to 'default'
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "goal_1_1705000000000",
      "userId": "user123",
      "targetDistance": 1000,
      "currentDistance": 1000,
      "isTracking": false,
      "isCompleted": true,
      "startTime": "2024-01-26T10:00:00.000Z",
      "completedAt": "2024-01-26T10:05:00.000Z",
      "createdAt": "2024-01-26T10:00:00.000Z"
    },
    {
      "id": "goal_2_1705001000000",
      "userId": "user123",
      "targetDistance": 1500,
      "currentDistance": 500,
      "isTracking": true,
      "isCompleted": false,
      "startTime": "2024-01-26T10:10:00.000Z",
      "createdAt": "2024-01-26T10:10:00.000Z"
    }
  ],
  "stats": {
    "totalGoals": 2,
    "completedGoals": 1,
    "activeGoals": 1,
    "totalTargetDistance": 2.5,      // km
    "totalCompletedDistance": 1.5    // km (only completed goals)
  },
  "message": "All walking goals retrieved"
}
```

---

### 5. Stop Walking Goal
**POST** `/api/walking/goals/stop`

**Request Body:**
```json
{
  "userId": "user123",           // Optional, defaults to 'default'
  "goalId": "goal_1_1705000000000"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "goal_1_1705000000000",
    "userId": "user123",
    "targetDistance": 1000,
    "currentDistance": 600,
    "isTracking": false,
    "isCompleted": false,
    "startTime": "2024-01-26T10:00:00.000Z",
    "createdAt": "2024-01-26T10:00:00.000Z"
  },
  "message": "Walking goal stopped"
}
```

---

## Frontend Integration

### 1. Start Goal
```javascript
// User selects 500m, 750m, 1000m or enters custom distance
const targetDistance = 1000; // meters

const response = await fetch('http://localhost:5000/api/walking/goals/start', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    userId: 'user123',
    targetDistance: targetDistance 
  })
});

const { data: goal } = await response.json();
// Store goal.id for subsequent updates
```

### 2. Update Distance (Every few seconds)
```javascript
// Called from background service with GPS/step counter data
const currentDistance = 250; // meters

const response = await fetch('http://localhost:5000/api/walking/goals/update', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId: 'user123',
    goalId: 'goal_1_1705000000000',
    currentDistance: currentDistance
  })
});

const { isCompleted, progressPercentage, message } = await response.json();

if (isCompleted) {
  // Show: "Congratulations! Target distance completed 🎉"
  // Stop background tracking
} else {
  // Update UI with progressPercentage
  // Display: "${currentDistance}m / ${targetDistance}m"
}
```

### 3. Get Current Status
```javascript
// Check if user has active goal on app start
const response = await fetch('http://localhost:5000/api/walking/goals/active?userId=user123');

if (response.ok) {
  const { data: goal, progressPercentage } = await response.json();
  // Resume tracking with existing goal
} else {
  // No active goal, show goal selection screen
}
```

---

## Key Features

### ✅ Real-time Tracking
- Update endpoint accepts live distance updates
- Progress calculated on every update
- No delay in completion detection

### ✅ Automatic Goal Completion
- Checks `currentDistance >= targetDistance` on every update
- Automatically sets completion flag and timestamp
- Returns success message with celebration emoji

### ✅ Multiple Preset Options
- 500m, 750m, 1000m preset selections
- Support for custom distances via input

### ✅ Background Service
- Logic runs on backend (not frontend)
- Frontend only displays distance and progress
- Distance updates come from GPS/step counter service

### ✅ Progress Tracking
- Percentage calculation: `(current / target) * 100`
- Kilometer conversion for display
- Maintains all historical goals

### ✅ User Isolation
- Each user has separate goals
- Multiple users can have concurrent active goals
- Only one active goal per user (enforced at start)

---

## Files Modified

1. **backend/src/models/walkingTypes.ts**
   - Added `WalkingGoal` interface
   - Added `walkingGoalsDB` in-memory storage
   - Added `generateGoalId()` function
   - Added `metersToKm()` and `kmToMeters()` utilities

2. **backend/src/controllers/walkingController.ts**
   - Added `startWalkingGoal()` - Create new goal
   - Added `updateWalkingGoal()` - Update progress and detect completion
   - Added `getActiveWalkingGoal()` - Retrieve current tracking
   - Added `getAllWalkingGoals()` - Get history with stats
   - Added `stopWalkingGoal()` - Stop tracking without completing

3. **backend/src/routes/walkingRoutes.ts**
   - Added 5 new routes for goal management
   - Updated imports with new controller functions

---

## Testing

### Test with curl:

```bash
# 1. Start a goal (1000m = 1km)
curl -X POST http://localhost:5000/api/walking/goals/start \
  -H "Content-Type: application/json" \
  -d '{"userId":"test-user","targetDistance":1000}'

# 2. Update progress (500m)
curl -X PUT http://localhost:5000/api/walking/goals/update \
  -H "Content-Type: application/json" \
  -d '{"userId":"test-user","goalId":"goal_1_1705000000000","currentDistance":500}'

# 3. Get active goal
curl http://localhost:5000/api/walking/goals/active?userId=test-user

# 4. Get all goals
curl http://localhost:5000/api/walking/goals?userId=test-user

# 5. Stop goal
curl -X POST http://localhost:5000/api/walking/goals/stop \
  -H "Content-Type: application/json" \
  -d '{"userId":"test-user","goalId":"goal_1_1705000000000"}'
```

---

## Future Enhancements

1. **Database Persistence** - Replace in-memory storage with MongoDB/PostgreSQL
2. **Real GPS Integration** - Connect with actual GPS or step counter services
3. **Leaderboards** - Compare user progress and achievements
4. **Push Notifications** - Notify users of goal completion
5. **Analytics** - Track completion rates, average speeds, trends
6. **Difficulty Levels** - Adaptive goals based on user fitness
7. **Social Sharing** - Share achievements with friends
8. **Pause/Resume** - Ability to temporarily pause active goals
