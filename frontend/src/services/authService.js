/**
 * Authentication API Service
 * Handles login, registration, password reset requests, and JWT token management
 * for the Node.js/Express REST API (which bridges to the Python analytics service).
 */

const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  (typeof process !== 'undefined' && process.env?.REACT_APP_API_URL) ||
  'http://localhost:5000/api';

const TOKEN_KEY = 'aurelia_auth_token';
const USER_KEY = 'aurelia_auth_user';

/**
 * Normalizes API error responses into a consistent Error object.
 */
class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

/**
 * Internal fetch wrapper with timeout, JSON serialization, and error catching.
 */
async function request(endpoint, { method = 'GET', body, token, timeoutMs = 12000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  const authToken = token || getToken();
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await response.json().catch(() => ({}))
      : {};

    if (!response.ok) {
      throw new ApiError(
        data.message || data.error || `Request failed with status ${response.status}`,
        response.status,
        data.errors || null
      );
    }

    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new ApiError('Request timed out. Please check your connection and try again.', 408);
    }
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(
      'Unable to reach the authentication server. Please try again shortly.',
      0
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Persists JWT and sanitized user metadata.
 * Uses localStorage when rememberMe is true, otherwise sessionStorage.
 * Note: For strict XSS defense in production, prefer HttpOnly SameSite cookies set by Express.
 */
export function storeSession({ token, user }, rememberMe = true) {
  clearSession();
  const storage = rememberMe ? window.localStorage : window.sessionStorage;
  if (token) {
    storage.setItem(TOKEN_KEY, token);
  }
  if (user) {
    storage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function getToken() {
  return (
    window.localStorage.getItem(TOKEN_KEY) ||
    window.sessionStorage.getItem(TOKEN_KEY) ||
    null
  );
}

export function getStoredUser() {
  const raw =
    window.localStorage.getItem(USER_KEY) ||
    window.sessionStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearSession() {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.sessionStorage.removeItem(TOKEN_KEY);
  window.sessionStorage.removeItem(USER_KEY);
}

/**
 * Authenticate an existing user.
 * @param {Object} credentials
 * @param {string} credentials.email
 * @param {string} credentials.password
 * @param {boolean} [credentials.rememberMe=false]
 */
export async function loginUser({ email, password, rememberMe = false }) {
  const payload = {
    email: email.trim().toLowerCase(),
    password,
    rememberMe,
  };

  const data = await request('/auth/login', {
    method: 'POST',
    body: payload,
  });

  if (data.token) {
    storeSession({ token: data.token, user: data.user }, rememberMe);
  }

  return data;
}

/**
 * Register a new user account and initialize their analytics profile.
 * @param {Object} registrationData
 * @param {string} registrationData.fullName
 * @param {string} registrationData.email
 * @param {string} registrationData.password
 * @param {'INR'|'USD'|'EUR'} registrationData.primaryCurrency
 * @param {boolean} registrationData.acceptedTerms
 */
export async function registerUser({
  fullName,
  email,
  password,
  primaryCurrency,
  acceptedTerms,
}) {
  const payload = {
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    password,
    primaryCurrency,
    acceptedTerms,
  };

  const data = await request('/auth/register', {
    method: 'POST',
    body: payload,
  });

  if (data.token) {
    storeSession({ token: data.token, user: data.user }, true);
  }

  return data;
}

/**
 * Trigger a password reset email via Express.
 * @param {string} email
 */
export async function requestPasswordReset(email) {
  return request('/auth/forgot-password', {
    method: 'POST',
    body: { email: email.trim().toLowerCase() },
  });
}

/**
 * Initiate Google OAuth redirect flow handled by the Express backend.
 */
export function getGoogleOAuthUrl() {
  return `${API_BASE_URL}/auth/google`;
}

export { ApiError };
