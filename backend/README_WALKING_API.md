# FitNote Walking API - Backend

A simple, student-friendly Node.js/Express backend for the FitNote fitness tracking mobile app. Track walking steps, calculate distances, and retrieve walking statistics with in-memory storage.

## 🎯 Quick Summary

**What it does:**
- Receives walking steps from the mobile app
- Converts steps to distance (1 step = 0.762 meters)
- Stores data in memory (no database needed)
- Provides REST APIs for adding and retrieving data
- Calculates total and average walking distances

**Perfect for:** Students, learning projects, prototyping

## 🚀 Quick Start

### 1. Install & Run
```bash
cd backend
npm install
npm run dev
```

Server will run on `http://localhost:3000`

### 2. Test API
```bash
# In another terminal
node test-walking.js
```

### 3. Connect Your Mobile App
```javascript
// From React Native/Expo
const response = await fetch('http://localhost:3000/api/walking/steps/save', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ steps: 5000, userId: 'user1' })
});
const data = await response.json();
console.log(`Distance: ${data.data.distance} km`);
```

---

## 📚 Documentation

### For Quick Understanding
- **[QUICK_START.md](./QUICK_START.md)** - 5-minute overview with examples
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Visual diagrams of how it works

### For Complete Reference
- **[WALKING_API_GUIDE.md](./WALKING_API_GUIDE.md)** - Full API documentation with all endpoints
- **[DEVELOPER_HANDBOOK.md](./DEVELOPER_HANDBOOK.md)** - Troubleshooting, code explanation, common mistakes

### For Testing
- **[test-walking.js](./test-walking.js)** - Automated test script with 10 different test cases

---

## 🔌 API Endpoints

### Add Walking Data (from steps)
```
POST /api/walking/steps/save
Body: { "steps": 5000, "userId": "user1" }
Returns: Calculated distance and record ID
```

### Get Statistics
```
GET /api/walking/steps/stats?userId=user1
Returns: Total distance, average distance, min/max
```

### Get All Records
```
GET /api/walking/steps?userId=user1
Returns: All walking records with stats
```

### Delete Records (for testing)
```
DELETE /api/walking/steps/all?userId=user1
Returns: Number of records deleted
```

---

## 📊 Distance Calculation

**Formula:** 1 step = 0.762 meters = 0.000762 km

**Examples:**
- 1,000 steps = 0.76 km
- 5,000 steps = 3.81 km
- 10,000 steps = 7.62 km

**Code:** See `src/models/walkingTypes.ts`

---

## 💾 Data Storage

All data stored in JavaScript arrays (in-memory):
```typescript
stepWalkingDB = [
  {
    id: 1,
    userId: "user1",
    steps: 5000,
    distance: 3.81,           // Automatically calculated
    timestamp: "2026-01-17T...",
    createdAt: "2026-01-17T..."
  },
  // ... more records
]
```

**Note:** Data is lost when server restarts (intentional for this project)

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── server.ts                      # Express app setup
│   ├── controllers/
│   │   └── walkingController.ts       # All API logic ⭐
│   ├── routes/
│   │   └── walkingRoutes.ts           # Endpoint definitions
│   └── models/
│       └── walkingTypes.ts            # Data types & calculations
├── test-walking.js                    # Automated tests
├── QUICK_START.md                     # 5-minute guide
├── WALKING_API_GUIDE.md               # Complete reference
├── ARCHITECTURE.md                    # Visual diagrams
├── DEVELOPER_HANDBOOK.md              # Troubleshooting & details
├── package.json
└── tsconfig.json
```

---

## ✅ What You Get

✓ **Simple & Clear Code** - Easy to understand and modify
✓ **In-Memory Storage** - No database setup needed
✓ **Automatic Calculations** - Steps to distance conversion
✓ **Statistics** - Total, average, min, max distances
✓ **Error Handling** - Validates all inputs
✓ **Multiple Users** - Separate data per user ID
✓ **TypeScript** - Type-safe code
✓ **CORS Enabled** - Works with mobile apps
✓ **Well Documented** - Multiple guide files
✓ **Test Suite** - Ready-to-run tests

---

## 🧪 Testing

### Run Automated Tests
```bash
npm run dev              # Terminal 1: Start server
node test-walking.js    # Terminal 2: Run tests
```

### Test with cURL
```bash
curl -X POST http://localhost:3000/api/walking/steps/save \
  -H "Content-Type: application/json" \
  -d '{"steps": 5000}'
```

### Test in Postman
1. Create POST to `http://localhost:3000/api/walking/steps/save`
2. Set body as JSON: `{"steps": 5000}`
3. Click Send

---

## 🛠️ Development

### Available Scripts
```bash
npm run dev     # Start with auto-reload (development)
npm run build   # Compile TypeScript to JavaScript
npm start       # Run compiled JavaScript (production)
npm run watch   # Watch for TypeScript changes
```

### Build for Production
```bash
npm run build   # Creates dist/ folder
npm start       # Runs dist/server.js
```

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
npm run dev
```

### CORS Error from Mobile App
Use your computer's IP address instead of `localhost`:
```bash
ipconfig  # Find IPv4 Address
# Use: http://<your-ip>:3000
```

### Modules Not Found
```bash
npm install
```

See **[DEVELOPER_HANDBOOK.md](./DEVELOPER_HANDBOOK.md)** for more troubleshooting

---

## 📈 Statistics Calculation

The API automatically calculates:

**Total Distance:**
```
Sum of all distances = distance₁ + distance₂ + distance₃ + ...
```

**Average Distance:**
```
Total Distance ÷ Number of Records
Example: 15 km ÷ 3 records = 5 km per record
```

**Min/Max:**
```
Lowest and highest distances in dataset
```

---

## 🔐 Security Notes

**This is a student project, not production-ready.**

For production, add:
- Authentication (JWT tokens)
- Database (MongoDB, PostgreSQL)
- Rate limiting
- Input sanitization
- HTTPS
- Logging

---

## 📚 Learning Resources

**Topics covered in this project:**
- ✓ Express.js server setup
- ✓ REST API design
- ✓ Request/response handling
- ✓ Data validation
- ✓ Array operations (filter, reduce, map)
- ✓ Error handling
- ✓ TypeScript basics
- ✓ CORS configuration

---

## 🤝 How to Use with Frontend

### From React Native/Expo App

```typescript
// Add walking data
const addWalking = async (steps: number) => {
  try {
    const response = await fetch('http://<IP>:3000/api/walking/steps/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ steps, userId: 'user1' })
    });
    const data = await response.json();
    if (data.success) {
      console.log(`✓ ${data.data.distance} km added`);
    }
  } catch (error) {
    console.error('Error:', error);
  }
};

// Get statistics
const getStats = async () => {
  try {
    const response = await fetch('http://<IP>:3000/api/walking/steps/stats?userId=user1');
    const data = await response.json();
    console.log(`Total: ${data.stats.totalDistance} km`);
    console.log(`Average: ${data.stats.averageDistance} km`);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

---

## 📋 Example Response

### Add Steps Response (201 Created)
```json
{
  "success": true,
  "data": {
    "id": 1,
    "userId": "user1",
    "steps": 5000,
    "distance": 3.81,
    "timestamp": "2026-01-17T10:30:00.000Z",
    "createdAt": "2026-01-17T10:30:00.000Z"
  },
  "message": "Walking record saved! 5000 steps converted to 3.81 km"
}
```

### Statistics Response (200 OK)
```json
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
  },
  "message": "Step-based walking statistics retrieved"
}
```

---

## ✨ Key Features

| Feature | Details |
|---------|---------|
| **Calculation** | 1 step = 0.762m = 0.000762km |
| **Storage** | In-memory JavaScript arrays |
| **Users** | Multiple users with separate data |
| **API Type** | RESTful with JSON |
| **Validation** | Input checking before processing |
| **Stats** | Total, average, min, max distances |
| **CORS** | Enabled for mobile apps |
| **Errors** | Clear error messages |

---

## 📝 Requirements Met

✅ **Node.js + Express.js** - Uses Express framework  
✅ **No Database** - In-memory storage only  
✅ **Receive Steps** - POST endpoint accepts steps  
✅ **Calculate Distance** - 1 step = 0.762 meters  
✅ **Calculate Average** - Statistics endpoint  
✅ **REST APIs:**
   - Add walking data ✓
   - Get total distance ✓
   - Get average distance ✓
✅ **Student Project** - Simple, well-documented code

---

## 🎓 Perfect For

- ✅ School/College Projects
- ✅ Learning Express.js
- ✅ Understanding REST APIs
- ✅ Mobile App Backend
- ✅ Portfolio Projects
- ✅ Prototyping

---

## 📞 Support

1. **Quick Start?** → Read `QUICK_START.md` (5 mins)
2. **Full Reference?** → Read `WALKING_API_GUIDE.md`
3. **How does it work?** → Read `ARCHITECTURE.md` (has diagrams)
4. **Issues?** → Read `DEVELOPER_HANDBOOK.md`
5. **Test it?** → Run `node test-walking.js`

---

## 📄 License

This is a student project for learning purposes.

---

**Built with ❤️ for students learning MAD (Mobile App Development)**

Start the server, send some steps, and track your walking! 🚶‍♂️
