import { getDatabaseStatus } from '../config/db.js';
import { getBlockedAccountError } from '../middleware/authMiddleware.js';
import Employee from '../models/Employee.js';
import User from '../models/User.js';
import {
  escapeRegex,
  normalizeAccountStatus,
  normalizeUserRole,
} from '../utils/accountStatus.js';
import {
  AUTH_COOKIE_NAME,
  createAuthSession,
  getAuthCookieOptions,
  revokeAuthSession,
} from '../utils/sessionUtils.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Normalizes a Mongoose user document into a safe frontend profile object
 * without exposing password hashes or internal Mongoose metadata.
 *
 * @param {import('mongoose').Document} userDoc
 * @returns {Object}
 */
function formatAuthUser(userDoc) {
  const role = normalizeUserRole(userDoc.role);
  const status = normalizeAccountStatus(userDoc.status);

  return {
    id: userDoc._id.toString(),
    employeeId: userDoc.employeeId,
    name: userDoc.name,
    email: userDoc.email,
    role,
    designation:
      userDoc.designation ||
      (role === 'admin' ? 'System Administrator' : 'Team Member'),
    department:
      userDoc.department ||
      (role === 'admin' ? 'Administration' : 'Operations'),
    shift: userDoc.shift || '10:00 AM - 07:00 PM IST',
    avatarColor: userDoc.avatarColor || 'bg-indigo-600',
    status,
  };
}

/**
 * POST /api/auth/signup
 * Public registration endpoint: creates a new employee account in MongoDB Atlas
 * with bcryptjs-hashed password, forced `employee` role, and forced `pending` status.
 */
export async function signup(req, res, next) {
  let createdEmployeeId = null;

  try {
    if (getDatabaseStatus() !== 'connected') {
      return res.status(503).json({
        success: false,
        message: 'Database connection is not ready. Please check MongoDB Atlas configuration.',
      });
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const employeeId =
      typeof req.body?.employeeId === 'string'
        ? req.body.employeeId.trim().toUpperCase()
        : '';
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const designation =
      typeof req.body?.designation === 'string' ? req.body.designation.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirmPassword =
      typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : undefined;

    if (!name || !employeeId || !email || !designation || !password) {
      return res.status(400).json({
        success: false,
        message:
          'Full Name, Employee ID, Email Address, Designation, and Password are all required.',
      });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    const emailPattern = new RegExp(`^${escapeRegex(email)}$`, 'i');
    const [existingUser, existingEmployee] = await Promise.all([
      User.findOne({ $or: [{ email: emailPattern }, { employeeId }] }),
      Employee.findOne({ $or: [{ email: emailPattern }, { employeeId }] }),
    ]);

    if (
      existingUser?.email?.toLowerCase() === email ||
      existingEmployee?.email?.toLowerCase() === email
    ) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    if (existingUser?.employeeId === employeeId || existingEmployee?.employeeId === employeeId) {
      return res.status(409).json({
        success: false,
        message: 'An account with this Employee ID already exists.',
      });
    }

    const employeeDoc = await Employee.create({
      employeeId,
      name,
      email,
      designation,
      department: 'Operations',
      shift: '10:00 AM - 07:00 PM IST',
      status: 'pending',
    });
    createdEmployeeId = employeeDoc._id;

    // Enforce `employee` role and `pending` status regardless of any client input.
    const userDoc = await User.create({
      name,
      email,
      password,
      role: 'employee',
      employeeId,
      employee: employeeDoc._id,
      designation,
      department: 'Operations',
      shift: '10:00 AM - 07:00 PM IST',
      status: 'pending',
    });

    employeeDoc.user = userDoc._id;
    await employeeDoc.save();

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Your account is pending Admin approval.',
      user: formatAuthUser(userDoc),
    });
  } catch (error) {
    if (createdEmployeeId) {
      await Employee.findByIdAndDelete(createdEmployeeId).catch(() => {});
    }
    return next(error);
  }
}

/**
 * POST /api/auth/login
 * Authenticates a user from MongoDB Atlas using case-insensitive email lookup and
 * bcryptjs verification, then creates a server-side session stored in MongoDB Atlas.
 */
export async function login(req, res, next) {
  try {
    if (getDatabaseStatus() !== 'connected') {
      return res.status(503).json({
        success: false,
        message: 'Database connection is not ready. Please check MongoDB Atlas configuration.',
      });
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rememberMe = Boolean(req.body?.rememberMe);

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email address and password are required.',
      });
    }

    // Match email case-insensitively so records edited directly in MongoDB Atlas still work.
    const emailPattern = new RegExp(`^${escapeRegex(email)}$`, 'i');
    const user = await User.findOne({ email: emailPattern }).select('+password');

    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
    }

    const blockedError = getBlockedAccountError(user.status);
    if (blockedError) {
      return res.status(blockedError.statusCode).json({
        success: false,
        message: blockedError.message,
      });
    }

    await User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });

    const sessionId = await createAuthSession(user._id, rememberMe);
    res.cookie(AUTH_COOKIE_NAME, sessionId, getAuthCookieOptions(rememberMe));

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      user: formatAuthUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/auth/logout
 * Deletes the server-side session from MongoDB Atlas and clears the HTTP-only cookie.
 */
export async function logout(req, res, next) {
  try {
    const sessionId = req.cookies?.[AUTH_COOKIE_NAME];
    await revokeAuthSession(sessionId);

    const isProduction = process.env.NODE_ENV === 'production';
    res.clearCookie(AUTH_COOKIE_NAME, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'strict' : 'lax',
      path: '/',
    });

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/auth/me
 * Returns the currently authenticated user profile verified fresh from MongoDB Atlas.
 */
export async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: formatAuthUser(req.user),
  });
}
