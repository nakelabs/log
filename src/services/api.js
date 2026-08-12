/**
 * Core API client for the log - SIWES Weekly Logbook Builder Backend.
 * Base URL: https://log-backend-ujytnd-108937-187-77-177-128.sslip.io
 */

const BASE_URL = 'https://log-backend-ujytnd-108937-187-77-177-128.sslip.io';

// ---------------------------------------------------------------------------
// Token helpers
// ---------------------------------------------------------------------------
const TOKEN_KEY = 'log_access_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  remove: () => localStorage.removeItem(TOKEN_KEY),
};

// ---------------------------------------------------------------------------
// Internal fetch wrapper
// ---------------------------------------------------------------------------

/**
 * Normalised API error that carries the HTTP status and parsed detail.
 */
export class ApiError extends Error {
  constructor(status, detail) {
    super(detail ?? `Request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

/**
 * Low-level fetch wrapper.
 * @param {string} path  - URL path, e.g. "/api/auth/login"
 * @param {RequestInit & { params?: Record<string,string> }} options
 */
async function request(path, { params, headers = {}, ...rest } = {}) {
  const token = tokenStorage.get();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = new URL(path, BASE_URL);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  }

  const response = await fetch(url.toString(), { 
    headers, 
    cache: 'no-store', // Prevent browser from caching GET requests (e.g. for reports)
    ...rest 
  });

  // 204 / empty body
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return null;
  }

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    // FastAPI validation errors have a `detail` field
    const detail =
      isJson && data?.detail
        ? Array.isArray(data.detail)
          ? data.detail.map((d) => d.msg).join(', ')
          : data.detail
        : String(data);
    throw new ApiError(response.status, detail);
  }

  return data;
}

// ---------------------------------------------------------------------------
// Convenience HTTP method helpers
// ---------------------------------------------------------------------------

function get(path, options = {}) {
  return request(path, { method: 'GET', ...options });
}

function post(path, body, options = {}) {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    ...options,
  });
}

/**
 * POST with application/x-www-form-urlencoded body (used by OAuth2 login).
 */
function postForm(path, formData, options = {}) {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(formData).toString(),
    ...options,
  });
}

// ---------------------------------------------------------------------------
// Auth API  –  /api/auth
// ---------------------------------------------------------------------------

/**
 * Register a new user.
 * @param {{ name: string, email: string, matric_number: string, institution: string, department: string, password: string }} payload
 * @returns {Promise<{ message: string, access_token: string, token_type: string }>}
 */
export function register(payload) {
  return post('/api/auth/register', payload);
}

/**
 * Login with email (used as username) and password.
 * Automatically stores the returned token.
 * @param {{ username: string, password: string }} credentials
 * @returns {Promise<{ access_token: string, token_type: string }>}
 */
export async function login({ username, password }) {
  const data = await postForm('/api/auth/login', {
    username,
    password,
    grant_type: 'password',
  });
  if (data?.access_token) {
    tokenStorage.set(data.access_token);
  }
  return data;
}

/**
 * Clear the stored token (client-side logout).
 */
export function logout() {
  tokenStorage.remove();
}

// ---------------------------------------------------------------------------
// User API  –  /api/user
// ---------------------------------------------------------------------------

/**
 * Get the authenticated user's profile.
 * @returns {Promise<{
 *   name: string,
 *   matric_number: string,
 *   department: string,
 *   free_generations_left: number,
 *   is_premium: boolean,
 *   premium_plan: string|null,
 *   premium_expiry: string|null,
 *   total_weeks_logged: number
 * }>}
 */
export function getProfile() {
  return get('/api/user/profile');
}

// ---------------------------------------------------------------------------
// Reports API  –  /api/reports
// ---------------------------------------------------------------------------

/**
 * Get all reports for the authenticated user.
 * @returns {Promise<Array<{
 *   id: number,
 *   week_number: number,
 *   monday_log: string|null,
 *   tuesday_log: string|null,
 *   wednesday_log: string|null,
 *   thursday_log: string|null,
 *   friday_log: string|null,
 *   compiled_content: string,
 *   image_url: string|null,
 *   created_at: string,
 *   updated_at: string
 * }>>}
 */
export function getReports() {
  return get('/api/reports');
}

/**
 * Get the 3 most recently updated reports.
 * @returns {Promise<Array<{ id: number, week_number: number, compiled_content: string, updated_at: string }>>}
 */
export function getRecentReports() {
  return get('/api/reports/recent-reports');
}

/**
 * Send a chat message to compile / refine a weekly report.
 * @param {{ week_number: number, user_message: string }} payload
 * @returns {Promise<{
 *   is_log_data: boolean,
 *   should_save: boolean,
 *   monday: string,
 *   tuesday: string,
 *   wednesday: string,
 *   thursday: string,
 *   friday: string,
 *   compiled_report: string,
 *   generate_image_flag: boolean,
 *   should_save_image: boolean,
 *   image_url: string,
 *   message: string
 * }>}
 */
export function sendChatMessage(payload) {
  return post('/api/reports/chat', payload);
}

/**
 * Get the chat history for a specific week.
 * @param {number} weekNumber
 * @returns {Promise<{ id: number, week_number: number, messages: Array<{ id: number, sender: string, content: string, created_at: string }> }>}
 */
export function getChatHistory(weekNumber) {
  return get(`/api/reports/chat/${weekNumber}`);
}

// ---------------------------------------------------------------------------
// Payments API  –  /api/payments
// ---------------------------------------------------------------------------
// Note: the webhook endpoint (/api/payments/webhook) is called by Paystack's
// servers directly and does not need a client-side function.

/**
 * Initialize a Paystack payment session.
 * @param {{ plan: 'Monthly Pass' | 'Optimization bundle' }} payload
 * @returns {Promise<{ success: boolean, authorization_url: string, reference: string }>}
 */
export function initializePayment(payload) {
  return post('/api/payments/initialize', payload);
}
