# FitNote Backend

Backend API for FitNote health tracking application.

## Features
- Heart Rate tracking with intelligent analysis
- RESTful API endpoints
- In-memory data storage

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
npm start
```

## API Endpoints

### Heart Rate

- `POST /api/heart-rate` - Save new heart rate reading
- `GET /api/heart-rate?userId=default` - Get all heart rate records
- `GET /api/heart-rate/latest?userId=default` - Get latest heart rate
- `DELETE /api/heart-rate/all?userId=default` - Delete all records

## Development

Server runs on: http://localhost:3000
