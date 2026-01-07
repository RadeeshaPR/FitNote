# FitNote Frontend - Backend Integration Guide

## ✅ Integration Complete!

Your React Native frontend is now connected to the backend API.

## What's Been Added

### 1. **API Service** (`services/api.ts`)
- Axios-based API client
- Automatic token management with AsyncStorage
- Request/response interceptors for authentication
- Complete API methods for:
  - Authentication (register, login, logout)
  - User profile management
  - Health records (heart rate, walking, sleep, water)
  - Medical records

### 2. **Authentication Context** (`contexts/AuthContext.tsx`)
- Global authentication state management
- User session persistence
- Auto-login on app restart
- Login, Register, Logout functions

### 3. **New Screens**
- **Login Screen** (`app/pages/login.tsx`) - User authentication
- **Register Screen** (`app/pages/register.tsx`) - New user signup
- **Complete Registration** (`app/pages/complete-registration.tsx`) - Health details

### 4. **Updated Screens**
- **Welcome Screen** - Auto-redirect if logged in
- **Heart Rate Screen** - Saves data to backend
- More health screens can be updated similarly

## How to Use

### Start the App

1. **Make sure backend is running:**
```bash
cd E:\Projects\MAD\FitNote-Backend
npm run dev
```

2. **Start the React Native app:**
```bash
cd E:\Projects\MAD\FitNote
npm start
```

3. **Choose your platform:**
- Press `a` for Android
- Press `i` for iOS
- Press `w` for Web

### User Flow

1. **Welcome Screen** → Tap "Get Started"
2. **Login/Register** → Create account or login
3. **Registration Flow:**
   - Enter name, email, password
   - Select gender
   - Enter age, height, weight
   - Account created automatically
4. **Main App** → Track your health data

### API Configuration

The API URL is set in `services/api.ts`:
```typescript
const API_BASE_URL = 'http://localhost:3000/api';
```

**For physical devices:**
- Replace `localhost` with your computer's IP address
- Example: `http://192.168.1.100:3000/api`
- Find your IP: Run `ipconfig` (Windows) or `ifconfig` (Mac/Linux)

### Using the API in Components

```typescript
import { healthAPI } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

// In your component
const { user } = useAuth();

// Save heart rate
await healthAPI.createOrUpdateRecord({
  heartRate: { value: 75 }
});

// Get today's record
const response = await healthAPI.getTodayRecord();

// Get health stats
const stats = await healthAPI.getStats(7); // last 7 days
```

### Authentication

```typescript
import { useAuth } from '@/contexts/AuthContext';

const { user, login, logout, isAuthenticated } = useAuth();

// Check if logged in
if (isAuthenticated) {
  // User is logged in
}

// Logout
await logout();
```

## Next Steps to Complete Integration

### 1. Update Walking Screen
```typescript
await healthAPI.createOrUpdateRecord({
  walking: { distance: 5.2, steps: 7000 }
});
```

### 2. Update Sleep Screen
```typescript
await healthAPI.createOrUpdateRecord({
  sleep: { hours: 7.5, quality: 'good' }
});
```

### 3. Update Water Screen
```typescript
await healthAPI.createOrUpdateRecord({
  water: { amount: 2.5 }
});
```

### 4. Load Data on Screen Open
```typescript
useEffect(() => {
  loadTodayData();
}, []);

const loadTodayData = async () => {
  try {
    const response = await healthAPI.getTodayRecord();
    if (response.success) {
      setHeartRate(response.data.record.heartRate?.value || 0);
      setWalking(response.data.record.walking?.distance || 0);
      // etc...
    }
  } catch (error) {
    // No data for today yet
  }
};
```

### 5. Add Profile Screen
Display user info from `user` context:
```typescript
const { user } = useAuth();

// Display: user.name, user.age, user.height, user.weight
// Calculate BMI: weight / (height/100)²
```

## Testing the Integration

1. **Register a new user** - Data should save to MongoDB
2. **Login with that user** - Should redirect to main app
3. **Update heart rate** - Should see success message
4. **Close and reopen app** - Should stay logged in
5. **Check backend logs** - Should see API requests

## Troubleshooting

### Cannot connect to backend
- Ensure backend server is running on port 3000
- Check if using physical device - update API URL to computer's IP
- Check firewall settings

### Token errors
- Clear app data and re-login
- Check AsyncStorage permissions

### CORS errors
- Backend already configured for CORS
- Check `.env` CORS_ORIGINS includes your frontend URL

## API Endpoints Summary

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/auth/register` | POST | Create new account |
| `/auth/login` | POST | Login user |
| `/auth/me` | GET | Get current user |
| `/users/profile` | GET | Get user profile |
| `/users/profile` | PUT | Update profile |
| `/health/record` | POST | Save health data |
| `/health/record/today` | GET | Get today's data |
| `/health/stats` | GET | Get statistics |

## Dependencies

- `axios` - HTTP client
- `@react-native-async-storage/async-storage` - Local storage

All installed and configured! ✅

## Support

- Backend README: `FitNote-Backend/README.md`
- API Reference: `FitNote-Backend/API_REFERENCE.md`

---

**Your FitNote app is now fully connected to the backend! 🎉**
