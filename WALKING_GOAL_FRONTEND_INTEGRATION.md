# Walking Goal Tracking - Frontend Integration Guide

## Quick Start

### 1. Create Walking Goal Service
Create `services/walkingGoalService.ts`:

```typescript
import { API_BASE_URL } from './config';

export interface WalkingGoal {
  id: string;
  userId: string;
  targetDistance: number;
  currentDistance: number;
  isTracking: boolean;
  isCompleted: boolean;
  startTime: string;
  completedAt?: string;
  createdAt: string;
}

class WalkingGoalService {
  /**
   * Start a new walking goal
   */
  async startGoal(userId: string, targetDistance: number): Promise<WalkingGoal> {
    const response = await fetch(`${API_BASE_URL}/walking/goals/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, targetDistance })
    });

    if (!response.ok) throw new Error('Failed to start goal');
    const { data } = await response.json();
    return data;
  }

  /**
   * Update goal progress
   * Call this every few seconds with current distance from GPS/step counter
   */
  async updateGoal(
    userId: string,
    goalId: string,
    currentDistance: number
  ): Promise<{ 
    goal: WalkingGoal; 
    isCompleted: boolean; 
    progressPercentage: number; 
    message: string;
  }> {
    const response = await fetch(`${API_BASE_URL}/walking/goals/update`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, goalId, currentDistance })
    });

    if (!response.ok) throw new Error('Failed to update goal');
    const { data, isCompleted, progressPercentage, message } = await response.json();
    
    return { goal: data, isCompleted, progressPercentage, message };
  }

  /**
   * Get current active goal
   */
  async getActiveGoal(userId: string): Promise<WalkingGoal | null> {
    const response = await fetch(`${API_BASE_URL}/walking/goals/active?userId=${userId}`);
    
    if (response.status === 404) return null;
    if (!response.ok) throw new Error('Failed to get active goal');
    
    const { data } = await response.json();
    return data;
  }

  /**
   * Get all goals for user
   */
  async getAllGoals(userId: string): Promise<{
    goals: WalkingGoal[];
    stats: {
      totalGoals: number;
      completedGoals: number;
      activeGoals: number;
      totalTargetDistance: number;
      totalCompletedDistance: number;
    };
  }> {
    const response = await fetch(`${API_BASE_URL}/walking/goals?userId=${userId}`);
    if (!response.ok) throw new Error('Failed to get goals');
    
    const { data, stats } = await response.json();
    return { goals: data, stats };
  }

  /**
   * Stop tracking a goal
   */
  async stopGoal(userId: string, goalId: string): Promise<WalkingGoal> {
    const response = await fetch(`${API_BASE_URL}/walking/goals/stop`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, goalId })
    });

    if (!response.ok) throw new Error('Failed to stop goal');
    const { data } = await response.json();
    return data;
  }
}

export default new WalkingGoalService();
```

---

## Usage Examples

### Screen 1: Goal Selection
```typescript
// User selects preset or enters custom distance
const startWalkingGoal = async (targetMeters: number) => {
  try {
    const goal = await walkingGoalService.startGoal('user-id', targetMeters);
    
    // Store goal ID for tracking
    setCurrentGoalId(goal.id);
    setIsTracking(true);
    
    // Start background service to get GPS/steps
    startLocationTracking();
    
  } catch (error) {
    showError('Failed to start goal');
  }
};

// Render preset buttons
<View>
  <Button title="500m" onPress={() => startWalkingGoal(500)} />
  <Button title="750m" onPress={() => startWalkingGoal(750)} />
  <Button title="1000m" onPress={() => startWalkingGoal(1000)} />
  <Button title="Custom" onPress={() => showCustomInput()} />
</View>
```

### Screen 2: Active Tracking
```typescript
// Background service updates distance every 2-3 seconds
useEffect(() => {
  const interval = setInterval(async () => {
    // Get current distance from GPS/step counter
    const currentDistance = getDistanceFromGPS();
    
    try {
      const { goal, isCompleted, progressPercentage, message } = 
        await walkingGoalService.updateGoal(
          'user-id', 
          currentGoalId, 
          currentDistance
        );
      
      // Update UI
      setCurrentDistance(currentDistance);
      setProgress(progressPercentage);
      setDisplayText(`${(currentDistance/1000).toFixed(2)} km / ${(goal.targetDistance/1000).toFixed(2)} km`);
      
      if (isCompleted) {
        // 🎉 SHOW CELEBRATION SCREEN
        showCompletionMessage(message);
        setIsTracking(false);
        stopLocationTracking();
      }
      
    } catch (error) {
      console.error('Update error:', error);
    }
  }, 2000); // Update every 2 seconds
  
  return () => clearInterval(interval);
}, [currentGoalId]);

// Render progress
<ProgressBar value={progress} />
<Text>{displayText}</Text>
```

### Screen 3: Completion Celebration
```typescript
{isCompleted && (
  <View style={styles.celebrationContainer}>
    <LottieView 
      source={require('./animations/confetti.json')} 
      autoPlay 
    />
    <Text style={styles.title}>
      Congratulations! 🎉
    </Text>
    <Text style={styles.message}>
      Target distance completed
    </Text>
    <Button 
      title="View History" 
      onPress={viewGoalHistory} 
    />
    <Button 
      title="Start New Goal" 
      onPress={resetAndStartNew} 
    />
  </View>
)}
```

### App Initialization: Resume Active Goal
```typescript
useEffect(() => {
  const resumeGoal = async () => {
    try {
      const activeGoal = await walkingGoalService.getActiveGoal('user-id');
      
      if (activeGoal) {
        // Resume tracking if already running
        setCurrentGoalId(activeGoal.id);
        setIsTracking(true);
        startLocationTracking();
      }
      
    } catch (error) {
      console.error('Failed to check active goal:', error);
    }
  };
  
  resumeGoal();
}, []);
```

### View Goal History
```typescript
const loadGoalHistory = async () => {
  const { goals, stats } = await walkingGoalService.getAllGoals('user-id');
  
  // Render list of goals
  return (
    <View>
      <Text>Total Goals: {stats.totalGoals}</Text>
      <Text>Completed: {stats.completedGoals}</Text>
      <Text>Total Distance: {stats.totalTargetDistance} km</Text>
      
      <FlatList
        data={goals}
        renderItem={({ item }) => (
          <GoalCard 
            goal={item}
            completed={item.isCompleted}
          />
        )}
      />
    </View>
  );
};
```

---

## Distance Update Flow

```
┌─────────────────────────────────────────────────────────────┐
│ USER STARTS GOAL (Select 500m/750m/1000m or custom)        │
└─────────────────────────────────────────────────────────────┘
                         ⬇
┌─────────────────────────────────────────────────────────────┐
│ Frontend: startGoal(targetMeters)                           │
│ Backend: Creates WalkingGoal with currentDistance = 0       │
│ Returns: { id: "goal_1_xxx", targetDistance: 1000, ... }   │
└─────────────────────────────────────────────────────────────┘
                         ⬇
┌─────────────────────────────────────────────────────────────┐
│ BACKGROUND SERVICE RUNNING                                  │
│ Gets distance from GPS or step counter                      │
│ Every 2-3 seconds: updateGoal(currentDistance)              │
└─────────────────────────────────────────────────────────────┘
                         ⬇
┌─────────────────────────────────────────────────────────────┐
│ Backend: updateGoal() - Every update                        │
│ ✓ Updates currentDistance                                   │
│ ✓ Calculates progressPercentage                             │
│ ✓ Checks: if (currentDistance >= targetDistance)            │
│   └─ YES: Set isCompleted=true, return success message      │
│   └─ NO: Return current progress                            │
└─────────────────────────────────────────────────────────────┘
                         ⬇
┌─────────────────────────────────────────────────────────────┐
│ Frontend: Receives update                                   │
│ Updates progress bar: progressPercentage                    │
│ If isCompleted:                                             │
│   └─ Stop background service                                │
│   └─ Show celebration: "Congratulations! 🎉"                │
│   └─ Allow user to start new goal                           │
└─────────────────────────────────────────────────────────────┘
```

---

## Configuration

### Preset Distances
```typescript
export const WALKING_DISTANCES = {
  SHORT: 500,      // 500 meters
  MEDIUM: 750,     // 750 meters
  LONG: 1000,      // 1000 meters
};
```

### Update Frequency
```typescript
// Update every 2-3 seconds for smooth progress tracking
const UPDATE_INTERVAL = 2000; // milliseconds
```

### Display Format
```typescript
// Always display as kilometers with 2 decimals
const displayDistance = (meters: number) => {
  return (meters / 1000).toFixed(2) + ' km';
};

// Example: 500m → "0.50 km", 1250m → "1.25 km"
```

---

## Error Handling

```typescript
// Handle goal already exists
if (error.message.includes('already has an active walking goal')) {
  const activeGoal = await walkingGoalService.getActiveGoal(userId);
  showAlert('Complete current goal first?', [
    { text: 'Cancel', onPress: () => {} },
    { 
      text: 'View Active', 
      onPress: () => resumeActiveGoal(activeGoal) 
    }
  ]);
}

// Handle network errors
if (!navigator.onLine) {
  showError('No internet connection. Updates will sync when online.');
}

// Handle goal not found
if (error.message.includes('not found')) {
  // Goal may have been deleted, start fresh
  setCurrentGoalId(null);
  setIsTracking(false);
}
```

---

## Performance Tips

1. **Debounce Updates** - Don't update faster than every 1-2 seconds
2. **Batch Requests** - If multiple users, batch updates in one request
3. **Local State** - Keep distance locally, send to server for verification
4. **Cache Goals** - Store completed goals locally to reduce API calls
5. **Minimize Payload** - Only send userId, goalId, and currentDistance

---

## State Management Example (Zustand)

```typescript
interface WalkingStore {
  currentGoalId: string | null;
  isTracking: boolean;
  currentDistance: number;
  targetDistance: number;
  progressPercentage: number;
  
  setGoal: (goalId: string, targetDistance: number) => void;
  updateDistance: (distance: number) => void;
  completeGoal: () => void;
  stopTracking: () => void;
}

export const useWalkingStore = create<WalkingStore>((set) => ({
  currentGoalId: null,
  isTracking: false,
  currentDistance: 0,
  targetDistance: 0,
  progressPercentage: 0,
  
  setGoal: (goalId, targetDistance) => set({
    currentGoalId: goalId,
    targetDistance,
    isTracking: true,
    currentDistance: 0
  }),
  
  updateDistance: (distance) => set((state) => ({
    currentDistance: distance,
    progressPercentage: (distance / state.targetDistance) * 100
  })),
  
  completeGoal: () => set({
    isTracking: false,
    progressPercentage: 100
  }),
  
  stopTracking: () => set({
    isTracking: false,
    currentGoalId: null
  })
}));
```
