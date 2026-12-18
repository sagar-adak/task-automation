import { apiRequest } from './apiClient';

/**
 * Backend authentication service using HTTP-only JWT cookies.
 * Never stores passwords or JWT tokens in browser storage.
 */
export const authService = {
  /**
   * Registers a new employee account awaiting Admin approval via `POST /api/auth/signup`.
   *
   * @param {{ name: string, employeeId: string, email: string, designation: string, password: string, confirmPassword: string }} payload
   * @returns {Promise<{ success: boolean, message: string, user: Object }>}
   */
  signup(payload) {
    return apiRequest('/auth/signup', {
      method: 'POST',
      body: payload,
    });
  },

  /**
   * Authenticates a user against MongoDB Atlas via `POST /api/auth/login`.
   *
   * @param {{ email: string, password: string, rememberMe?: boolean }} credentials
   * @returns {Promise<{ success: boolean, user: Object }>}
   */
  login({ email, password, rememberMe = false }) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password, rememberMe },
    });
  },

  /**
   * Clears the HTTP-only JWT cookie via `POST /api/auth/logout`.
   *
   * @returns {Promise<{ success: boolean, message: string }>}
   */
  logout() {
    return apiRequest('/auth/logout', {
      method: 'POST',
    });
  },

  /**
   * Retrieves the current authenticated user verified by the server cookie.
   *
   * @returns {Promise<{ success: boolean, user: Object }>}
   */
  getCurrentUser() {
    return apiRequest('/auth/me', {
      method: 'GET',
    });
  },
};
