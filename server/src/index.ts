/**
 * Fitness App API Server
 * Express + MySQL REST API
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { testConnection } from './config/db';
import { errorHandler } from './middleware/errorHandler';

// Route imports
import foodsRouter from './routes/foods';
import foodLogsRouter from './routes/foodLogs';
import goalsRouter from './routes/goals';
import recipesRouter from './routes/recipes';
import exercisesRouter from './routes/exercises';
import workoutsRouter from './routes/workouts';
import streaksRouter from './routes/streaks';

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*', // Allow Expo dev server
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

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler (must be last)
app.use(errorHandler);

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

start();