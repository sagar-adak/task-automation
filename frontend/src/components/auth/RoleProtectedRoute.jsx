import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

/**
 * Guards role-restricted routes against unauthorized direct URL navigation.
 * Uses server-verified `user.role` (`admin` or `employee`).
 */
export default function RoleProtectedRoute({ allowedRoles, redirectTo = '/', children }) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
}
