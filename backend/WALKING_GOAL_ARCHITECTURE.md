# Walking Goal Architecture Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React Native)                       │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌──────────────────────┐  ┌──────────────────┐  ┌──────────────┐   │
│  │ Goal Selection       │  │ Active Tracking  │  │ Celebration  │   │
│  │ Screen               │  │ Screen           │  │ Screen       │   │
│  ├──────────────────────┤  ├──────────────────┤  ├──────────────┤   │
│  │ • 500m button        │  │ • Progress bar   │  │ • Confetti   │   │
│  │ • 750m button        │  │ • Distance text  │  │ • Message    │   │
│  │ • 1000m button       │  │ • Stop button    │  │ • Next Goal  │   │
│  │ • Custom input       │  │                  │  │   button     │   │
│  └──────────────────────┘  └──────────────────┘  └──────────────┘   │
│         ⬇️ startGoal()           ⬇️ updateGoal()                      │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │ Background Service (GPS / Step Counter)                         │ │
│  ├─────────────────────────────────────────────────────────────────┤ │
│  │ • Reads GPS location or step data every 2-3 seconds            │ │
│  │ • Calculates distance from starting point                      │ │
│  │ • Sends currentDistance to backend                             │ │
│  │ • Stops when goal completed or user stops                      │ │
│  └─────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                  ⬇️ ⬆️
                           HTTP / REST API
                                  ⬇️ ⬆️
┌─────────────────────────────────────────────────────────────────────┐
│                      BACKEND (Node.js Express)                       │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │ API Routes (walking/goals/*)                                   │ │
│  ├─────────────────────────────────────────────────────────────────┤ │
│  │ POST   /goals/start   → startWalkingGoal()                     │ │
│  │ PUT    /goals/update  → updateWalkingGoal()                    │ │
│  │ GET    /goals/active  → getActiveWalkingGoal()                 │ │
│  │ GET    /goals         → getAllWalkingGoals()                   │ │
│  │ POST   /goals/stop    → stopWalkingGoal()                      │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                  ⬇️                                    │
│  ┌──────────────────────┐  ┌──────────────────────────────────────┐  │
│  │ Controllers          │  │ Data Processing                      │  │
│  ├──────────────────────┤  ├──────────────────────────────────────┤  │
│  │ walkingController.ts │  │ • Validate targetDistance > 0       │  │
│  │                      │  │ • Check for active goals             │  │
│  │ 5 exported functions │  │ • Calculate progressPercentage       │  │
│  │                      │  │ • DETECT COMPLETION:                │  │
│  │                      │  │   if (current >= target) ✓           │  │
│  │                      │  │ • Convert units (m ↔ km)             │  │
│  │                      │  │ • Filter by userId                   │  │
│  └──────────────────────┘  └──────────────────────────────────────┘  │
│                                  ⬇️                                    │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │ Data Models (walkingTypes.ts)                                  │ │
│  ├─────────────────────────────────────────────────────────────────┤ │
│  │ WalkingGoal Interface:                                         │ │
│  │ {                                                              │ │
│  │   id: string;              // "goal_1_1705000000000"           │ │
│  │   userId: string;          // "user123"                        │ │
│  │   targetDistance: number;  // 1000 (meters)                    │ │
│  │   currentDistance: number; // 500 (meters)                     │ │
│  │   isTracking: boolean;     // true/false                       │ │
│  │   isCompleted: boolean;    // true/false                       │ │
│  │   startTime: string;       // ISO timestamp                    │ │
│  │   completedAt?: string;    // ISO timestamp (if completed)     │ │
│  │   createdAt: string;       // ISO timestamp                    │ │
│  │ }                                                              │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                  ⬇️                                    │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │ In-Memory Database                                             │ │
│  ├─────────────────────────────────────────────────────────────────┤ │
│  │ walkingGoalsDB: WalkingGoal[] = [                               │ │
│  │   {                                                            │ │
│  │     id: "goal_1_1705000000000",                                │ │
│  │     userId: "user123",                                         │ │
│  │     targetDistance: 1000,                                      │ │
│  │     currentDistance: 500,                                      │ │
│  │     isTracking: true,                                          │ │
│  │     isCompleted: false,                                        │ │
│  │     ...                                                        │ │
│  │   },                                                           │ │
│  │   ...                                                          │ │
│  │ ]                                                              │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

---

## API Flow Sequence

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER ACTIONS                              │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┴──────────────────────┐
        │                                            │
    1️⃣ SELECT GOAL                            2️⃣ RESUME APP
        │                                            │
        ▼                                            ▼
    POST /goals/start              GET /goals/active
    { userId, targetDistance }     { userId }
        │                                │
        ├─ Validate targetDistance > 0   │
        ├─ Check no active goal exists   │
        ├─ Create WalkingGoal object     │
        └─ Return: { id, data }         │
                    │                    │
                    ▼                    ▼
            ┌──────────────────┐  ┌─────────────────┐
            │ Frontend Stores  │  │ Goal Found?     │
            │ Goal ID          │  ├─ YES: Resume   │
            └──────────────────┘  │     tracking    │
                    │             ├─ NO: Show      │
                    │             │      selection  │
                    ▼             └─────────────────┘
            Start Background             │
            Service (GPS/Steps)          │
                    │                    │
                    └────────┬───────────┘
                             │
                             ▼
        ┌────────────────────────────────────┐
        │   TRACKING LOOP (Every 2-3 sec)    │
        └────────────────────────────────────┘
                             │
                    ▼────────▼────────▼
            GET Distance From Service
            │
            ▼
        PUT /goals/update
        { userId, goalId, currentDistance }
            │
            ├─ Update goal.currentDistance
            ├─ Calculate progressPercentage
            └─ CHECK COMPLETION:
                if (currentDistance >= targetDistance) {
                    ├─ Set isCompleted = true
                    ├─ Set isTracking = false
                    ├─ Record completedAt
                    └─ Return { isCompleted: true, message: "🎉" }
                } else {
                    └─ Return { isCompleted: false, progressPercentage }
                }
            │
            ▼
        Frontend Receives Response
        ├─ isCompleted = false?
        │  └─ Update progress bar
        │  └─ Display distance
        │  └─ Continue loop
        │
        └─ isCompleted = true?
           ├─ Show celebration screen
           ├─ Stop background service
           └─ Allow new goal
```

---

## Data State Throughout Lifecycle

### State 1: Goal Created
```javascript
{
  id: "goal_1_1705000000000",
  userId: "user123",
  targetDistance: 1000,      // 1 km
  currentDistance: 0,        // Not started yet
  isTracking: true,
  isCompleted: false,
  startTime: "2024-01-26T10:00:00Z",
  createdAt: "2024-01-26T10:00:00Z"
}
```
**Frontend**: Shows "0.00 km / 1.00 km", Progress: 0%

### State 2: Halfway There
```javascript
{
  id: "goal_1_1705000000000",
  userId: "user123",
  targetDistance: 1000,
  currentDistance: 500,      // 0.5 km
  isTracking: true,
  isCompleted: false,
  startTime: "2024-01-26T10:00:00Z",
  createdAt: "2024-01-26T10:00:00Z"
}
```
**Frontend**: Shows "0.50 km / 1.00 km", Progress: 50%

### State 3: Goal Completed ✅
```javascript
{
  id: "goal_1_1705000000000",
  userId: "user123",
  targetDistance: 1000,
  currentDistance: 1000,     // Reached target!
  isTracking: false,         // Stopped tracking
  isCompleted: true,         // ✓ Completed
  startTime: "2024-01-26T10:00:00Z",
  completedAt: "2024-01-26T10:05:00Z",  // When completed
  createdAt: "2024-01-26T10:00:00Z"
}
```
**Frontend**: Shows celebration screen with "Congratulations! Target distance completed 🎉"

### State 4: Goal Stopped (Not Completed)
```javascript
{
  id: "goal_1_1705000000000",
  userId: "user123",
  targetDistance: 1000,
  currentDistance: 600,      // Partial progress
  isTracking: false,         // No longer tracking
  isCompleted: false,        // Never completed
  startTime: "2024-01-26T10:00:00Z",
  createdAt: "2024-01-26T10:00:00Z"
  // No completedAt (only set when actually completed)
}
```
**Frontend**: Shows "Stopped at 0.60 km / 1.00 km"

---

## Response Format Consistency

### Success Response (With Data)
```json
{
  "success": true,
  "data": { /* WalkingGoal object */ },
  "message": "Human readable message",
  "progressPercentage": 50,      // When applicable
  "isCompleted": false           // When applicable
}
```

### Success Response (Without Data)
```json
{
  "success": true,
  "message": "Action completed"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Specific error message"
}
```

### HTTP Status Codes
- **201 Created**: POST /goals/start (new goal created)
- **200 OK**: All other successful requests
- **400 Bad Request**: Invalid input, validation failure
- **404 Not Found**: Goal not found, no active goal
- **500 Server Error**: Internal error

---

## Implementation Checklist

### Backend ✅
- [x] WalkingGoal interface defined
- [x] walkingGoalsDB array created
- [x] generateGoalId() function
- [x] startWalkingGoal() controller
- [x] updateWalkingGoal() with completion detection
- [x] getActiveWalkingGoal() controller
- [x] getAllWalkingGoals() with stats
- [x] stopWalkingGoal() controller
- [x] Routes registered
- [x] Error handling implemented
- [x] Distance conversion utilities

### Frontend (To Do)
- [ ] Create WalkingGoalService
- [ ] Goal selection screen (500m/750m/1000m/custom)
- [ ] Active tracking screen with progress bar
- [ ] Celebration screen for completion
- [ ] Background service for GPS/steps
- [ ] Goal history screen
- [ ] Resume logic on app start
- [ ] Error handling and retry logic
- [ ] State management (Zustand/Redux)
- [ ] UI animations and feedback

---

## Unit Test Examples

```typescript
describe('Walking Goal API', () => {
  test('POST /goals/start creates valid goal', async () => {
    const response = await request.post('/goals/start').send({
      userId: 'test-user',
      targetDistance: 1000
    });
    expect(response.status).toBe(201);
    expect(response.body.data.isTracking).toBe(true);
    expect(response.body.data.currentDistance).toBe(0);
  });

  test('PUT /goals/update completes goal at target', async () => {
    const goal = await createGoal('test-user', 1000);
    const response = await request.put('/goals/update').send({
      userId: 'test-user',
      goalId: goal.id,
      currentDistance: 1000
    });
    expect(response.body.isCompleted).toBe(true);
    expect(response.body.progressPercentage).toBe(100);
    expect(response.body.message).toContain('Congratulations');
  });

  test('PUT /goals/update returns progress when not complete', async () => {
    const goal = await createGoal('test-user', 1000);
    const response = await request.put('/goals/update').send({
      userId: 'test-user',
      goalId: goal.id,
      currentDistance: 500
    });
    expect(response.body.isCompleted).toBe(false);
    expect(response.body.progressPercentage).toBe(50);
  });

  test('POST /goals/start prevents multiple active goals', async () => {
    await createGoal('test-user', 1000);
    const response = await request.post('/goals/start').send({
      userId: 'test-user',
      targetDistance: 500
    });
    expect(response.status).toBe(400);
    expect(response.body.error).toContain('already has an active');
  });

  test('GET /goals/active returns 404 when no active goal', async () => {
    const response = await request.get('/goals/active').query({
      userId: 'no-goal-user'
    });
    expect(response.status).toBe(404);
  });
});
```
