import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

dotenv.config();

/**
 * Idempotent initial Admin setup script.
 * Reads real Admin details strictly from environment variables (never hardcoded).
 *
 * Required env vars:
 * - MONGODB_URI
 * - ADMIN_NAME
 * - ADMIN_EMAIL
 * - ADMIN_PASSWORD
 * Optional:
 * - ADMIN_EMPLOYEE_ID (defaults to ADMIN-01)
 */
async function seedInitialAdmin() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const employeeId = (process.env.ADMIN_EMPLOYEE_ID?.trim() || 'ADMIN-01').toUpperCase();

  if (!name || !email || !password) {
    console.error(
      '[Seed] Missing required environment variables: ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be set in backend/.env.',
    );
    process.exit(1);
  }

  if (password.length < 6) {
    console.error('[Seed] ADMIN_PASSWORD must be at least 6 characters long.');
    process.exit(1);
  }

  const connected = await connectDB();
  if (!connected) {
    console.error('[Seed] Could not connect to MongoDB Atlas. Check MONGODB_URI in backend/.env.');
    process.exit(1);
  }

  try {
    const existingAdmin = await User.findOne({
      $or: [{ email }, { employeeId }],
    });

    if (existingAdmin) {
      console.log(
        `[Seed] Admin account already exists (${existingAdmin.email}, role=${existingAdmin.role}). No duplicate created.`,
      );
      return;
    }

    const adminUser = await User.create({
      name,
      email,
      password,
      role: 'admin',
      employeeId,
      designation: 'System Administrator',
      department: 'Administration',
      status: 'active',
    });

    console.log(
      `[Seed] Initial Admin created successfully: ${adminUser.email} (${adminUser.employeeId})`,
    );
  } catch (error) {
    console.error(`[Seed] Failed to create initial Admin: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedInitialAdmin();
