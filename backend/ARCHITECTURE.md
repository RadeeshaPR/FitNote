# Walking API - Architecture & Flow Diagrams

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    MOBILE APP (Frontend)                    │
│                  (React Native / Expo)                      │
│                                                              │
│  - walking.tsx displays distance counter                   │
│  - Sends step data via HTTP requests                       │
│  - Receives statistics from backend                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ HTTP Requests
                     │ (JSON)
                     ▼
┌─────────────────────────────────────────────────────────────┐
│            EXPRESS.JS BACKEND (Node.js)                     │
│                  (Running on :3000)                         │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                   ROUTES LAYER                       │  │
│  │  /api/walking/steps/save    (POST)                  │  │
│  │  /api/walking/steps/stats   (GET)                   │  │
│  │  /api/walking/steps         (GET)                   │  │
│  │  /api/walking/steps/all     (DELETE)                │  │
│  └────────────┬─────────────────────────────────────────┘  │
│               │                                             │
│  ┌────────────▼─────────────────────────────────────────┐  │
│  │              CONTROLLER LAYER                        │  │
│  │  - saveWalkingFromSteps()                           │  │
│  │  - getStepWalkingStats()                            │  │
│  │  - getAllStepWalking()                              │  │
│  │  - deleteAllStepWalking()                           │  │
│  │                                                      │  │
│  │  Functions:                                         │  │
│  │  - calculateDistanceFromSteps()                     │  │
│  │  - Calculate average from array                     │  │
│  │  - Validate input data                              │  │
│  └────────────┬─────────────────────────────────────────┘  │
│               │                                             │
│  ┌────────────▼─────────────────────────────────────────┐  │
│  │         IN-MEMORY DATA STORE (Arrays)               │  │
│  │                                                      │  │
│  │  stepWalkingDB: StepBasedWalkingRecord[] = [        │  │
│  │    {                                                │  │
│  │      id: 1,                                         │  │
│  │      userId: "user1",                              │  │
│  │      steps: 5000,                                  │  │
│  │      distance: 3.81,  // Calculated!              │  │
│  │      timestamp: "2026-01-17T10:30:00.000Z"        │  │
│  │    },                                               │  │
│  │    { id: 2, ... },                                 │  │
│  │    { id: 3, ... }                                  │  │
│  │  ]                                                  │  │
│  │                                                      │  │
│  │  Data structure in: models/walkingTypes.ts         │  │
│  └────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## API Request/Response Flow

### Flow 1: Adding Steps

```
STEP 1: Mobile App Sends Request
┌──────────────────────────────────────────┐
│ POST /api/walking/steps/save             │
│ {                                        │
│   "steps": 5000,                         │
│   "userId": "user1"                      │
│ }                                        │
└────────────┬─────────────────────────────┘
             │
             ▼
STEP 2: Backend Validates Input
┌──────────────────────────────────────────┐
│ ✓ Steps is a number                      │
│ ✓ Steps > 0                              │
│ ✗ Return error if validation fails       │
└────────────┬─────────────────────────────┘
             │
             ▼
STEP 3: Calculate Distance
┌──────────────────────────────────────────┐
│ distance = 5000 × 0.000762               │
│ distance = 3.81 km                       │
│                                          │
│ Code:                                    │
│ calculateDistanceFromSteps(5000)         │
│   → 5000 * 0.000762 = 3.81               │
└────────────┬─────────────────────────────┘
             │
             ▼
STEP 4: Create Record & Store
┌──────────────────────────────────────────┐
│ {                                        │
│   id: 1,           // Auto-generated     │
│   userId: "user1",                       │
│   steps: 5000,                           │
│   distance: 3.81,  // Calculated!       │
│   timestamp: "2026-01-17T10:30:00Z",    │
│   createdAt: "2026-01-17T10:30:00Z"     │
│ }                                        │
│                                          │
│ Add to stepWalkingDB array               │
└────────────┬─────────────────────────────┘
             │
             ▼
STEP 5: Send Response to App
┌──────────────────────────────────────────┐
│ HTTP 201 Created                         │
│ {                                        │
│   "success": true,                       │
│   "data": { /* record */ },              │
│   "message": "Walking record saved!      │
│              5000 steps = 3.81 km"       │
│ }                                        │
└──────────────────────────────────────────┘
```

---

### Flow 2: Getting Statistics

```
STEP 1: Mobile App Requests Stats
┌──────────────────────────────────────────┐
│ GET /api/walking/steps/stats             │
│ Query: userId=user1                      │
└────────────┬─────────────────────────────┘
             │
             ▼
STEP 2: Retrieve All Records for User
┌──────────────────────────────────────────┐
│ Filter stepWalkingDB by userId           │
│                                          │
│ Found records:                           │
│ [                                        │
│   { id: 1, steps: 5000, distance: 3.81},│
│   { id: 2, steps: 8000, distance: 6.10},│
│   { id: 3, steps: 6500, distance: 4.95} │
│ ]                                        │
└────────────┬─────────────────────────────┘
             │
             ▼
STEP 3: Calculate Statistics
┌──────────────────────────────────────────┐
│ totalSteps = 5000 + 8000 + 6500          │
│            = 19,500 steps                │
│                                          │
│ totalDistance = 3.81 + 6.10 + 4.95       │
│              = 14.86 km                  │
│                                          │
│ averageDistance = 14.86 ÷ 3              │
│                = 4.95 km per record      │
│                                          │
│ maxDistance = 6.10 km                    │
│ minDistance = 3.81 km                    │
└────────────┬─────────────────────────────┘
             │
             ▼
STEP 4: Send Stats Response
┌──────────────────────────────────────────┐
│ HTTP 200 OK                              │
│ {                                        │
│   "success": true,                       │
│   "stats": {                             │
│     "totalSteps": 19500,                 │
│     "totalDistance": 14.86,              │
│     "totalRecords": 3,                   │
│     "averageSteps": 6500,                │
│     "averageDistance": 4.95,             │
│     "maxDistance": 6.10,                 │
│     "minDistance": 3.81                  │
│   }                                      │
│ }                                        │
└──────────────────────────────────────────┘
```

---

## Data Model Diagram

```
StepBasedWalkingRecord
├── id: number                  ← Auto-generated by generateId()
├── userId: string              ← "user1", "user2", etc.
├── steps: number               ← 5000, 8000, 6500...
├── distance: number            ← Calculated from steps
│                                 Formula: steps × 0.000762
├── timestamp: string           ← When it was recorded
└── createdAt: string           ← Server timestamp


Example Record:
{
  "id": 1,
  "userId": "student-001",
  "steps": 5000,
  "distance": 3.81,
  "timestamp": "2026-01-17T10:30:00.000Z",
  "createdAt": "2026-01-17T10:30:00.000Z"
}

In-Memory Array:
stepWalkingDB[
  { Record 1 },
  { Record 2 },
  { Record 3 }
]
```

---

## File Structure & Responsibilities

```
backend/
│
├── src/
│   │
│   ├── server.ts
│   │   ├── Create Express app
│   │   ├── Setup middleware (CORS, JSON parser)
│   │   ├── Mount routes
│   │   └── Start HTTP server on port 3000
│   │
│   ├── routes/
│   │   └── walkingRoutes.ts
│   │       ├── POST   /api/walking/steps/save
│   │       ├── GET    /api/walking/steps/stats
│   │       ├── GET    /api/walking/steps
│   │       └── DELETE /api/walking/steps/all
│   │
│   ├── controllers/
│   │   └── walkingController.ts        ← MAIN LOGIC HERE!
│   │       ├── saveWalkingFromSteps()
│   │       ├── getStepWalkingStats()
│   │       ├── getAllStepWalking()
│   │       └── deleteAllStepWalking()
│   │
│   └── models/
│       └── walkingTypes.ts             ← DATA STRUCTURES & IN-MEMORY DB
│           ├── interface StepBasedWalkingRecord
│           ├── stepWalkingDB: array
│           ├── calculateDistanceFromSteps()
│           └── generateId()
│
├── package.json      ← Dependencies
├── tsconfig.json     ← TypeScript config
└── test-walking.js   ← Test file
```

---

## Calculation Flow Diagram

```
USER WALKS → STEPS COUNTED → APP SENDS STEPS → BACKEND RECEIVES
                                                    │
                                                    ▼
                         ┌─────────────────────────────────────┐
                         │  CALCULATE DISTANCE                 │
                         │                                     │
                         │  Input: steps = 5000                │
                         │                                     │
                         │  distance = steps × 0.000762 km    │
                         │  distance = 5000 × 0.000762         │
                         │  distance = 3.81 km                 │
                         │                                     │
                         │  Constants:                         │
                         │  - 1 step = 0.762 meters           │
                         │  - 1 km = 1000 meters              │
                         │  - 0.762m ÷ 1000 = 0.000762 km     │
                         │                                     │
                         └──────────────┬──────────────────────┘
                                        │
                                        ▼
                        ┌────────────────────────────────────┐
                        │  STORE IN DATABASE                 │
                        │  stepWalkingDB.push({              │
                        │    id: 1,                          │
                        │    steps: 5000,                    │
                        │    distance: 3.81,                 │
                        │    userId: "user1",                │
                        │    timestamp: "2026-01-17..."      │
                        │  })                                │
                        └────────────┬─────────────────────┘
                                     │
                    ┌────────────────┴────────────────┐
                    │                                 │
                    ▼                                 ▼
        ┌──────────────────────┐      ┌──────────────────────────┐
        │  RETRIEVE ON DEMAND  │      │  CALCULATE STATISTICS    │
        │                      │      │                          │
        │  When user asks:     │      │  totalDistance = sum of  │
        │  "Show my stats"     │      │                 distances│
        │                      │      │                          │
        │  Returns all records │      │  averageDistance = total │
        │  stored in array     │      │                 / count  │
        └──────────────────────┘      └──────────────────────────┘
```

---

## Error Handling Flow

```
Request Received
│
├─ Validate Input
│  │
│  ├─ ✗ Steps is not a number
│  │  → Error: "Steps must be a number"
│  │
│  ├─ ✗ Steps <= 0
│  │  → Error: "Steps must be greater than 0"
│  │
│  └─ ✓ Valid input
│     │
│     ├─ Generate ID
│     ├─ Calculate distance
│     ├─ Create record
│     ├─ Store in array
│     └─ ✓ Return success (201)
```

---

## Memory Layout

```
When Server Starts:
┌─────────────────────────────────────┐
│ stepWalkingDB = []                  │  ← Empty array
│ idCounter = 1                       │  ← ID generator
│ AVERAGE_STRIDE_LENGTH = 0.000762    │  ← Constant
└─────────────────────────────────────┘

After First POST Request (5000 steps):
┌─────────────────────────────────────┐
│ stepWalkingDB = [                   │
│   {                                 │
│     id: 1,                          │
│     userId: "user1",                │
│     steps: 5000,                    │
│     distance: 3.81,                 │
│     timestamp: "...",               │
│     createdAt: "..."                │
│   }                                 │
│ ]                                   │
│ idCounter = 2                       │
└─────────────────────────────────────┘

After Second POST Request (8000 steps, same user):
┌─────────────────────────────────────┐
│ stepWalkingDB = [                   │
│   { id: 1, userId: "user1", ... },  │
│   {                                 │
│     id: 2,           ← New ID      │
│     userId: "user1",                │
│     steps: 8000,                    │
│     distance: 6.10,                 │
│     ...                             │
│   }                                 │
│ ]                                   │
│ idCounter = 3                       │
└─────────────────────────────────────┘

Stats Calculation (GET /stats):
Filter: all records with userId = "user1"
Result: [Record 1, Record 2]

Calculations:
totalSteps = 5000 + 8000 = 13000
totalDistance = 3.81 + 6.10 = 9.91 km
averageDistance = 9.91 / 2 = 4.955 ≈ 4.96 km
```

---

## Lifecycle: From App to Database

```
┌─────────────────────────────────────────────────────────────┐
│  USER INTERACTION IN MOBILE APP                             │
│  Click "Add 5000 steps" button                              │
└────────────┬────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│  FRONTEND (walking.tsx)                                     │
│  Calls: fetch('/.../api/walking/steps/save', {             │
│    method: 'POST',                                          │
│    body: JSON.stringify({ steps: 5000, userId: 'user1' })   │
│  })                                                         │
└────────────┬────────────────────────────────────────────────┘
             │
             │ HTTP POST Request
             │ (JSON Body)
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│  ROUTE HANDLER (walkingRoutes.ts)                           │
│  router.post('/steps/save', saveWalkingFromSteps)           │
└────────────┬────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│  CONTROLLER (walkingController.ts)                          │
│  - Extract: steps, userId from req.body                    │
│  - Validate: steps > 0 && is number                        │
│  - Calculate: distance = steps × 0.000762                  │
│  - Generate: unique ID                                     │
│  - Create: record object                                   │
└────────────┬────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│  DATA STORAGE (walkingTypes.ts)                             │
│  stepWalkingDB.push({                                       │
│    id: 1,                                                   │
│    userId: "user1",                                         │
│    steps: 5000,                                             │
│    distance: 3.81,                                          │
│    timestamp: "2026-01-17T10:30:00Z",                      │
│    createdAt: "2026-01-17T10:30:00Z"                       │
│  })                                                         │
└────────────┬────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│  RESPONSE (JSON)                                            │
│  {                                                          │
│    "success": true,                                         │
│    "data": { /* the record */ },                            │
│    "message": "5000 steps converted to 3.81 km"            │
│  }                                                          │
└────────────┬────────────────────────────────────────────────┘
             │
             │ HTTP 201 Response
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│  FRONTEND RECEIVES & DISPLAYS                               │
│  - Shows new distance: "3.81 km"                            │
│  - Updates UI                                               │
│  - User sees walking data updated                           │
└─────────────────────────────────────────────────────────────┘
```

---

## Summary

The Walking API follows this pattern:

```
Request → Routes → Controller → (Validate) → (Calculate) → 
(Store) → Response
```

**Storage:** Simple JavaScript arrays (in-memory)
**Calculation:** Steps × 0.000762 = Distance in km
**Statistics:** Sum and divide to get totals and averages
**Response:** JSON format with success flag and data

Simple, effective, and perfect for learning! 🎓
