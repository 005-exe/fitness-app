/**
 * Fitness App API Server
 * Express + MySQL REST API
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { testConnection } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';

// Route imports
import foodsRouter from './routes/foods.js';
import foodLogsRouter from './routes/foodLogs.js';
import goalsRouter from './routes/goals.js';
import recipesRouter from './routes/recipes.js';
import exercisesRouter from './routes/exercises.js';
import workoutsRouter from './routes/workouts.js';
import streaksRouter from './routes/streaks.js';
import scheduleRouter from './routes/schedule.js';

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

// Middleware
const explicitOrigins = [
  process.env.CORS_ORIGIN || 'http://192.168.0.105:8081', // React Native (Expo)
  process.env.FLUTTER_WEB_ORIGIN,                        // Flutter web (set in .env)
  'http://localhost:3000',  // Flutter web (default)
  'http://localhost:8080',  // Flutter web alt
  'http://127.0.0.1:3000',
  'http://127.0.0.1:8080',
].filter(Boolean) as string[];

const isProduction = process.env.NODE_ENV === 'production';

// In development, allow any localhost/127.0.0.1 port + explicit origins
// In production, only allow explicit origins
const corsOrigin = isProduction
  ? explicitOrigins
  : (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin) return callback(null, true); // Allow non-browser requests (e.g., curl, Postman)
      if (explicitOrigins.includes(origin)) return callback(null, true);
      if (/^http:\/\/localhost:\d+$/.test(origin)) return callback(null, true);
      if (/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) return callback(null, true);
      return callback(new Error('Not allowed by CORS'));
    };

app.use(cors({
  origin: corsOrigin,
  credentials: true,
}));
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/foods', foodsRouter);
app.use('/api/food-logs', foodLogsRouter);
app.use('/api/goals', goalsRouter);
app.use('/api/recipes', recipesRouter);
app.use('/api/exercises', exercisesRouter);
app.use('/api/workouts', workoutsRouter);
app.use('/api/streaks', streaksRouter);
app.use('/api/schedule', scheduleRouter);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler (must be last)
app.use(errorHandler);

// Vercel serverless functions import this app directly (no listen())
export default app;

// Start server
async function start() {
  try {
    await testConnection();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
      console.log(`📱 API available at http://<YOUR_LAN_IP>:${PORT}/api`);
      console.log(`🏥 Health check: http://<YOUR_LAN_IP>:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

if (process.env.VERCEL !== '1') {
  start();
}