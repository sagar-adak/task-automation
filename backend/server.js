import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import { connectDB, getDatabaseStatus } from './config/db.js';
import { startReminderJob } from './jobs/reminderJob.js';
import { verifySameOrigin } from './middleware/authMiddleware.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import authRoutes from './routes/authRoutes.js';
import employeeRoutes from './routes/employeeRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import scheduleRoutes from './routes/scheduleRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import workUpdateRoutes from './routes/workUpdateRoutes.js';

dotenv.config();

// Enforce Asia/Kolkata timezone across Node.js scheduling and date formatting.
process.env.TZ = process.env.TZ || 'Asia/Kolkata';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Trust reverse proxy headers on Render for accurate rate-limiting and HTTPS cookies.
app.set('trust proxy', 1);

// Security headers & CORS with credentials for HTTP-only session cookies
app.use(helmet());
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  }),
);

// Request body & cookie parsers
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(verifySameOrigin);

// Public root route for Render deployment verification
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Task Automation Backend is running successfully',
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'smart-task-automation-backend',
    timezone: process.env.TZ,
    database: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/work-updates', workUpdateRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/settings', settingsRoutes);

// Centralized 404 and error handling
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  const connected = await connectDB();
  if (connected) {
    startReminderJob();
  }

  app.listen(PORT, () => {
    console.log(
      `[Server] Running on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'}, TZ=${process.env.TZ})`,
    );
  });
}

startServer();
