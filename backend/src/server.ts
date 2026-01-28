
import cors from 'cors';
import express, { Application, Request, Response } from 'express';
import heartRateRoutes from './routes/heartRateRoutes';

// ✅ ADD THIS LINE (walking routes)
import walkingRoutes from './routes/walking.routes';

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/heart-rate', heartRateRoutes);

// ✅ ADD THIS LINE (walking API)
app.use('/api/walking', walkingRoutes);

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 Heart Rate API available at http://localhost:${PORT}/api/heart-rate`);
  console.log(`🚶 Walking API available at http://localhost:${PORT}/api/walking`);
  console.log(`🌐 Network: http://172.17.74.163:${PORT}/api/heart-rate`);
});

server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use`);
  } else {
    console.error('❌ Server error:', error);
  }
  process.exit(1);
});

server.on('listening', () => {
  console.log('✅ Server is actively listening for connections');
});

export default app;















/*import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import heartRateRoutes from './routes/heartRateRoutes';



const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/heart-rate', heartRateRoutes);


// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 Heart Rate API available at http://localhost:${PORT}/api/heart-rate`);
  console.log(`🚶 Walking API available at http://localhost:${PORT}/api/walking`);
  console.log(`🌐 Network: http://172.17.74.163:${PORT}/api/heart-rate`);
});

server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use`);
  } else {
    console.error('❌ Server error:', error);
  }
  process.exit(1);
});

server.on('listening', () => {
  console.log('✅ Server is actively listening for connections');
});

export default app;*/
