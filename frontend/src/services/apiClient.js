const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Shared fetch wrapper configured for cookie-based JWT authentication (`credentials: 'include'`).
 *
 * @param {string} path - Endpoint path relative to `/api` (e.g., `/auth/login`).
 * @param {RequestInit & { body?: any }} [options={}] - Request options.
 * @returns {Promise<any>} Parsed JSON response payload.
 */
console.log("API Base URL:", API_BASE_URL);
console.log("API Path:", path);
console.log("Final API URL:", `${API_BASE_URL}${path}`);

export async function apiRequest(path, options = {}) {
  const { body, headers, ...rest } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    credentials: 'include',
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body !== undefined
      ? { body: typeof body === 'string' ? body : JSON.stringify(body) }
      : {}),
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.message || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}
