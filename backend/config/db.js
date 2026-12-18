import mongoose from 'mongoose';

/**
 * Establishes a MongoDB Atlas connection using the `MONGODB_URI` environment variable.
 *
 * @returns {Promise<boolean>} True if connected, false if URI is not configured or connection failed.
 */
export async function connectDB() {
  const mongoUri = process.env.MONGODB_URI?.trim();

  if (!mongoUri) {
    console.warn(
      '[DB] MONGODB_URI is not set in .env. Add your MongoDB Atlas connection string to connect.',
    );
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`[DB] MongoDB Atlas connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`[DB] MongoDB connection error: ${error.message}`);
    return false;
  }
}

/**
 * Maps Mongoose connection `readyState` codes to readable labels for health checks.
 *
 * @returns {'connected'|'connecting'|'disconnecting'|'disconnected'}
 */
export function getDatabaseStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'disconnected';
}
