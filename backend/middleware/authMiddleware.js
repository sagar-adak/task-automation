import User from '../models/User.js';
import { normalizeAccountStatus, normalizeUserRole } from '../utils/accountStatus.js';
import { AUTH_COOKIE_NAME, findActiveSession } from '../utils/sessionUtils.js';

/**
 * Maps non-active account statuses to their exact HTTP status and user-facing message.
 *
 * @param {string} rawStatus
 * @returns {{ statusCode: number, message: string }|null}
 */
export function getBlockedAccountError(rawStatus) {
  const status = normalizeAccountStatus(rawStatus);

  if (status === 'pending') {
    return {
      statusCode: 403,
      message: 'Your account is pending Admin approval.',
    };
  }

  if (status === 'rejected') {
    return {
      statusCode: 403,
      message: 'Your registration request has been rejected.',
    };
  }

  if (status === 'inactive') {
    return {
      statusCode: 403,
      message: 'Your account has been deactivated.',
    };
  }

  return null;
}

/**
 * Verifies the HTTP-only session cookie against MongoDB Atlas and fetches the latest
 * user role and status directly from the `users` collection on every request.
 */
export async function protect(req, res, next) {
  try {
    const sessionId = req.cookies?.[AUTH_COOKIE_NAME];

    if (!sessionId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.',
      });
    }

    const session = await findActiveSession(sessionId);
    if (!session) {
      return res.status(401).json({
        success: false,
        message: 'Session expired or invalid. Please sign in again.',
      });
    }

    const user = await User.findById(session.user).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account no longer exists.',
      });
    }

    const blockedError = getBlockedAccountError(user.status);
    if (blockedError) {
      return res.status(blockedError.statusCode).json({
        success: false,
        message: blockedError.message,
      });
    }

    // Always apply live database role and normalized status.
    user.role = normalizeUserRole(user.role);
    user.status = normalizeAccountStatus(user.status);
    req.user = user;
    req.sessionId = sessionId;

    return next();
  } catch (error) {
    return next(error);
  }
}

/**
 * Lightweight CSRF defense for cookie-authenticated state-changing requests.
 * Verifies that any browser-supplied `Origin` header matches the configured `CLIENT_URL`.
 */
export function verifySameOrigin(req, res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.get('origin');
  const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

  if (origin && origin !== allowedOrigin) {
    return res.status(403).json({
      success: false,
      message: 'Cross-origin request blocked by CSRF policy.',
    });
  }

  return next();
}
