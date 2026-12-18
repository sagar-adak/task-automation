import { normalizeUserRole } from '../utils/accountStatus.js';

/**
 * Express middleware restricting access to users whose current MongoDB `role`
 * matches one of `allowedRoles`.
 *
 * @param {...('admin'|'employee')} allowedRoles
 */
export function authorizeRoles(...allowedRoles) {
  const normalizedAllowed = allowedRoles.map((r) => normalizeUserRole(r));

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    const currentRole = normalizeUserRole(req.user.role);
    if (!normalizedAllowed.includes(currentRole)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission to perform this action.',
      });
    }

    return next();
  };
}
