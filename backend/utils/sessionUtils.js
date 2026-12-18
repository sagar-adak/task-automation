import crypto from 'crypto';
import Session from '../models/Session.js';

export const AUTH_COOKIE_NAME = 'sta_session_id';

const SESSION_SHORT_MS = 24 * 60 * 60 * 1000;
const SESSION_REMEMBER_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Generates an opaque server-side session stored in MongoDB Atlas.
 * Does not require `JWT_SECRET`, keeping local and development setup simple.
 *
 * @param {string} userId - MongoDB User `_id`.
 * @param {boolean} [rememberMe=false] - Extends session lifetime to 7 days when enabled.
 * @returns {Promise<string>} Opaque session ID stored in an HTTP-only cookie.
 */
export async function createAuthSession(userId, rememberMe = false) {
  const sessionId = crypto.randomBytes(32).toString('hex');
  const ttlMs = rememberMe ? SESSION_REMEMBER_MS : SESSION_SHORT_MS;
  const expiresAt = new Date(Date.now() + ttlMs);

  await Session.create({
    sessionId,
    user: userId,
    rememberMe: Boolean(rememberMe),
    expiresAt,
  });

  return sessionId;
}

/**
 * Looks up an active, non-expired session record in MongoDB Atlas.
 *
 * @param {string} sessionId
 * @returns {Promise<import('mongoose').Document|null>}
 */
export async function findActiveSession(sessionId) {
  if (!sessionId || typeof sessionId !== 'string') return null;

  return Session.findOne({
    sessionId,
    expiresAt: { $gt: new Date() },
  });
}

/**
 * Revokes a single session in MongoDB Atlas during logout.
 *
 * @param {string} sessionId
 * @returns {Promise<void>}
 */
export async function revokeAuthSession(sessionId) {
  if (!sessionId) return;
  await Session.deleteOne({ sessionId });
}

/**
 * Revokes all sessions belonging to a user (e.g., on deactivation, rejection, or deletion).
 *
 * @param {string} userId
 * @returns {Promise<void>}
 */
export async function revokeUserSessions(userId) {
  if (!userId) return;
  await Session.deleteMany({ user: userId });
}

/**
 * Builds HTTP-only cookie options for the server-side session cookie.
 * When `rememberMe` is false, omits `maxAge` so it behaves as a browser session cookie.
 *
 * @param {boolean} [rememberMe=false]
 * @returns {import('express').CookieOptions}
 */
export function getAuthCookieOptions(rememberMe = false) {
  const isProduction = process.env.NODE_ENV === 'production';

  const options = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    path: '/',
  };

  if (rememberMe) {
    options.maxAge = SESSION_REMEMBER_MS;
  }

  return options;
}
