export const ACCOUNT_STATUSES = ['pending', 'active', 'rejected', 'inactive'];

export const USER_ROLES = ['admin', 'employee'];

/**
 * Normalizes legacy and current status strings into canonical lowercase values:
 * `pending`, `active`, `rejected`, or `inactive`.
 *
 * @param {string} status
 * @returns {'pending'|'active'|'rejected'|'inactive'}
 */
export function normalizeAccountStatus(status) {
  const value = String(status || '').trim().toLowerCase();
  if (value === 'active') return 'active';
  if (value === 'rejected') return 'rejected';
  if (value === 'inactive') return 'inactive';
  if (value === 'pending' || value === 'pending approval') return 'pending';
  return 'pending';
}

/**
 * Normalizes role strings from MongoDB documents to `admin` or `employee`.
 *
 * @param {string} role
 * @returns {'admin'|'employee'}
 */
export function normalizeUserRole(role) {
  const value = String(role || '').trim().toLowerCase();
  return value === 'admin' ? 'admin' : 'employee';
}

/**
 * Escapes special RegExp characters for safe case-insensitive exact email queries.
 *
 * @param {string} input
 * @returns {string}
 */
export function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
