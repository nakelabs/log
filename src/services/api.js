/**
 * Core API client for the log - SIWES Weekly Logbook Builder Backend.
 * Base URL: https://api.logai.online
 */

const BASE_URL = 'https://api.logai.online';

// ---------------------------------------------------------------------------
// Token helpers
// ---------------------------------------------------------------------------
const TOKEN_KEY = 'log_access_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY),
  set: (token, rememberMe = true) => {
    if (rememberMe) {
      localStorage.setItem(TOKEN_KEY, token);
      sessionStorage.removeItem(TOKEN_KEY);
    } else {
      sessionStorage.setItem(TOKEN_KEY, token);
      localStorage.removeItem(TOKEN_KEY);
    }
  },
  remove: () => {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  },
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

  if (response.status === 401) {
    tokenStorage.remove();
    window.dispatchEvent(new CustomEvent('auth:expired'));
    // Redirect to sign in unless we are already on auth pages or public pages
    const publicPaths = ['/', '/pricing', '/how-it-works', '/learn-more', '/features', '/terms', '/privacy'];
    if (!window.location.pathname.startsWith('/sign') && !publicPaths.includes(window.location.pathname)) {
      window.location.href = '/signin';
    }
  }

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
 * Login or register with a Google OAuth token.
 * Automatically stores the returned token.
 * @param {string} token - The access token from Google
 * @returns {Promise<{ message: string, access_token: string, token_type: string }>}
 */
export async function googleLogin(token) {
  const data = await post('/api/auth/google', { token });
  if (data?.access_token) {
    tokenStorage.set(data.access_token);
  }
  return data;
}

import { queryClient } from './queryClient';

/**
 * Log out user by invalidating the token via API and clearing client-side storage.
 */
export async function logout() {
  try {
    await request('/api/auth/logout', { method: 'POST' });
  } catch (error) {
    console.warn('Logout API call failed:', error);
  } finally {
    tokenStorage.remove();
    queryClient.clear();
  }
}

/**
 * Request a password reset link to be sent to the given email.
 * @param {{ email: string }} payload 
 * @returns {Promise<{ message: string, reset_token: string }>}
 */
export function forgotPassword(payload) {
  return post('/api/auth/forgot-password', payload);
}

/**
 * Reset password using the token sent to email.
 * @param {{ token: string, new_password: string }} payload 
 * @returns {Promise<any>}
 */
export function resetPassword(payload) {
  return post('/api/auth/reset-password', payload);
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

/**
 * Update the authenticated user's profile with company information.
 * @param {{ company_name: string, company_unit: string }} data 
 * @returns {Promise<any>}
 */
export function updateProfile(data) {
  return post('/api/user/update-profile', data);
}

/**
 * Update the authenticated Google user's profile with all missing information.
 * @param {{ matric_number: string, institution: string, department: string, company_name: string, company_unit: string, siwes_duration_weeks: number }} data 
 * @returns {Promise<any>}
 */
export function updateGoogleProfile(data) {
  return post('/api/user/update-google-profile', data);
}

/**
 * Set want_slides_generation column to True or False based on client input.
 * @param {{ want_slides_generation: boolean }} data 
 * @returns {Promise<any>}
 */
export function updateWantSlidesGeneration(data) {
  return post('/api/user/want-slides-generation', data);
}

/**
 * Soft delete the authenticated user's account.
 * @returns {Promise<any>}
 */
export function deleteAccount() {
  return request('/api/user/me', { method: 'DELETE' });
}

/**
 * Request an AUST student verification code to be sent to the given email.
 * @param {{ email: string }} payload 
 * @returns {Promise<any>}
 */
export function austRequestVerification(payload) {
  return post('/api/user/aust-request-verification', payload);
}

/**
 * Verify the 6-digit code sent to the AUST student email.
 * @param {{ code: string }} payload 
 * @returns {Promise<any>}
 */
export function austVerifyCode(payload) {
  return post('/api/user/aust-verify-code', payload);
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
 * Delete a report and its associated ChatSession (and ChatMessages) for a specific week_number.
 * @param {number|string} weekNumber
 * @returns {Promise<any>}
 */
export function deleteReport(weekNumber) {
  return request(`/api/reports/${weekNumber}`, { method: 'DELETE' });
}

/**
 * Get all generated documents for the authenticated user.
 * @returns {Promise<Array<any>>}
 */
export function getGeneratedDocuments() {
  return get('/api/reports/documents');
}

/**
 * Get all generated slides for the authenticated user.
 * @returns {Promise<Array<any>>}
 */
export function getGeneratedSlides() {
  return get('/api/reports/slides');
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
 * @param {{ week_number: number, user_message: string } | FormData} payload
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
export async function sendChatMessage(payload) {
  if (payload instanceof FormData) {
    const token = tokenStorage.get();
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${BASE_URL}/api/reports/chat`, {
      method: 'POST',
      headers,
      body: payload,
    });

    if (!response.ok) {
      const errorText = await response.text();
      let detail = errorText;
      try {
        const errJson = JSON.parse(errorText);
        detail = errJson.detail || errorText;
      } catch(e) {}
      throw new ApiError(response.status, detail);
    }
    return await response.json();
  }
  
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

/**
 * Get a list of verified report guides.
 * @returns {Promise<Array<{ id: number, school_name: string, title: string, status: string, created_at: string, updated_at: string }>>}
 */
export function getVerifiedGuides() {
  return get('/api/reports/guides/verified');
}

/**
 * Save manual logs for a week.
 * @param {{ week_number: number, monday_log: string, tuesday_log: string, wednesday_log: string, thursday_log: string, friday_log: string }} payload 
 * @returns {Promise<any>}
 */
export function saveManualLog(payload) {
  return post('/api/reports/logs', payload);
}

/**
 * Transform a single day's log text using AI ('polish', 'elaborate', or 'formalize').
 * @param {{ text: string, action: 'polish' | 'elaborate' | 'formalize' }} payload
 * @returns {Promise<{ original_text: string, transformed_text: string, action: string }>}
 */
export function transformDayLog(payload) {
  return post('/api/reports/transform-log', payload);
}

/**
 * Extract logs from uploaded images using Gemini.
 * @param {FormData} formData - Contains up to 24 images
 * @returns {Promise<{ weeks: Array<{ week_number: number, monday_log: string, tuesday_log: string, wednesday_log: string, thursday_log: string, friday_log: string }> }>}
 */
export async function extractLogsFromImages(formData) {
  const token = tokenStorage.get();
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}/api/reports/extract-logs`, {
    method: 'POST',
    headers,
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    const detail = data?.detail
      ? Array.isArray(data.detail)
        ? data.detail.map((d) => d.msg).join(', ')
        : data.detail
      : String(data);
    throw new ApiError(response.status, detail);
  }
  return data;
}


/**
 * Generate a full SIWES Technical Report Word Document.
 * @param {FormData} formData - Contains report_guide (file or string), internship_period, academic_supervisor, industry_supervisor
 * @returns {Promise<boolean>} Resolves when download is triggered
 */
export async function generateDocument(formData) {
  const token = tokenStorage.get();
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}/api/reports/document`, {
    method: 'POST',
    headers,
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    let detail = errorText;
    try {
      const errJson = JSON.parse(errorText);
      detail = errJson.detail || errorText;
    } catch(e) {}
    throw new ApiError(response.status, detail);
  }

  const blob = await response.blob();
  
  // Try to get filename from Content-Disposition header
  let filename = 'SIWES_Technical_Report.docx';
  const contentDisposition = response.headers.get('content-disposition');
  if (contentDisposition && contentDisposition.includes('attachment')) {
    const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
    const matches = filenameRegex.exec(contentDisposition);
    if (matches != null && matches[1]) { 
      filename = matches[1].replace(/['"]/g, '');
    }
  }

  // Programmatically trigger download
  const downloadUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(downloadUrl);
  
  return true;
}

/**
 * Generate a full SIWES Defense Presentation PowerPoint (.pptx).
 * @param {{ internship_period: string, academic_supervisor: string, industry_supervisor: string, level: string }} payload
 * @returns {Promise<boolean>} Resolves when download is triggered
 */
export async function generateSlides(payload) {
  const token = tokenStorage.get();
  const headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}/api/reports/slides`, {
    method: 'POST',
    headers,
    body: new URLSearchParams(payload).toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    let detail = errorText;
    try {
      const errJson = JSON.parse(errorText);
      detail = errJson.detail || errorText;
    } catch(e) {}
    throw new ApiError(response.status, detail);
  }

  const blob = await response.blob();
  
  // Try to get filename from Content-Disposition header
  let filename = 'SIWES_Defense_Presentation.pptx';
  const contentDisposition = response.headers.get('content-disposition');
  if (contentDisposition && contentDisposition.includes('attachment')) {
    const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
    const matches = filenameRegex.exec(contentDisposition);
    if (matches != null && matches[1]) { 
      filename = matches[1].replace(/['"]/g, '');
    }
  }

  // Programmatically trigger download
  const downloadUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(downloadUrl);
  
  return true;
}

/**
 * Download a generated document or presentation by its ID.
 * @param {number|string} documentId
 * @returns {Promise<boolean>} Resolves when download is triggered
 */
export async function downloadReport(documentId) {
  const token = tokenStorage.get();
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}/api/reports/download/${documentId}`, {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    let detail = errorText;
    try {
      const errJson = JSON.parse(errorText);
      detail = errJson.detail || errorText;
    } catch(e) {}
    throw new ApiError(response.status, detail);
  }

  const blob = await response.blob();
  
  // Try to get filename from Content-Disposition header
  let filename = `Report_${documentId}.docx`;
  const contentDisposition = response.headers.get('content-disposition');
  if (contentDisposition && contentDisposition.includes('attachment')) {
    const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
    const matches = filenameRegex.exec(contentDisposition);
    if (matches != null && matches[1]) { 
      filename = matches[1].replace(/['"]/g, '');
    }
  }

  // Programmatically trigger download
  const downloadUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(downloadUrl);
  
  return true;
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

/**
 * Verify a Paystack payment session after callback.
 * @param {string} reference
 * @returns {Promise<{ success: boolean, message: string }>}
 */
export function verifyPayment(reference) {
  return get(`/api/payments/verify?reference=${reference}`);
}

/**
 * Retrieve all subscriptions associated with the current user.
 * @returns {Promise<Array<{
 *   id: number,
 *   plan_name: string,
 *   paystack_subscription_code: string,
 *   status: string,
 *   amount: number,
 *   next_payment_date: string,
 *   created_at: string
 * }>>}
 */
export function getSubscriptions() {
  return get('/api/payments/subscriptions');
}

// ---------------------------------------------------------------------------
// Referrals API  –  /api/referrals
// ---------------------------------------------------------------------------

/**
 * Get the authenticated user's referral details.
 * @returns {Promise<{
 *   referral_code: string,
 *   referral_link: string,
 *   referred_by_id: number,
 *   referred_by_name: string,
 *   referral_wallet_balance: number,
 *   total_referral_earnings: number,
 *   referral_money_used: number,
 *   total_referrals_count: number,
 *   total_qualified_referrals: number
 * }>}
 */
export function getReferralDetails() {
  return get('/api/referrals/details');
}

/**
 * Retrieve all users referred by the current user.
 * @returns {Promise<{
 *   total_number: number,
 *   referred_users: Array<{
 *     id: number,
 *     name: string,
 *     email: string,
 *     registered_at: string,
 *     has_purchased: boolean,
 *     reward_status: string
 *   }>
 * }>}
 */
export function getReferredUsers() {
  return get('/api/referrals/referred-users');
}

/**
 * Retrieve detailed referral transaction history for the authenticated user.
 * @returns {Promise<Array<{
 *   id: number,
 *   type: string,
 *   amount: number,
 *   description: string,
 *   created_at: string
 * }>>}
 */
export function getReferralHistory() {
  return get('/api/referrals/history');
}

/**
 * Retrieve list of Nigerian banks supported by Paystack for transfer payouts.
 * @returns {Promise<Array<{
 *   name: string,
 *   code: string,
 *   slug: string
 * }>>}
 */
export function getBanks() {
  return get('/api/referrals/banks');
}

/**
 * Resolve and verify a bank account number against a bank code using Paystack.
 * @param {string} account_number 
 * @param {string} bank_code 
 * @returns {Promise<{
 *   account_number: string,
 *   account_name: string,
 *   bank_code: string
 * }>}
 */
export function resolveAccount(account_number, bank_code) {
  return get('/api/referrals/resolve-account', { params: { account_number, bank_code } });
}

/**
 * Place a withdrawal request for the user's referral balance.
 * @param {{
 *   amount: number,
 *   bank_code: string,
 *   bank_name: string,
 *   account_number: string,
 *   account_name: string
 * }} payload
 * @returns {Promise<{
 *   id: number,
 *   user_id: number,
 *   amount: number,
 *   bank_code: string,
 *   bank_name: string,
 *   account_number: string,
 *   account_name: string,
 *   transfer_code: string,
 *   status: string,
 *   created_at: string,
 *   updated_at: string
 * }>}
 */
export function createWithdrawal(payload) {
  return post('/api/referrals/withdraw', payload);
}

/**
 * Finalize a pending Paystack withdrawal request by providing the OTP sent to the admin email.
 * @param {{ transfer_code: string, otp: string }} payload 
 * @returns {Promise<{ success: boolean, status: string, message: string }>}
 */
export function finalizeWithdrawal(payload) {
  return post('/api/referrals/withdraw/finalize', payload);
}

/**
 * Retrieve the latest active or pending withdrawal request for a user.
 * Used by the admin frontend approval portal at /withdrawal-request/{user_id}.
 * @param {number|string} user_id 
 * @returns {Promise<{
 *   id: number,
 *   user_id: number,
 *   amount: number,
 *   bank_code: string,
 *   bank_name: string,
 *   account_number: string,
 *   account_name: string,
 *   transfer_code: string,
 *   status: string,
 *   created_at: string,
 *   updated_at: string
 * }>}
 */
export function getUserWithdrawalRequest(user_id) {
  return get(`/api/referrals/withdraw/user/${user_id}`);
}

/**
 * Retrieve all withdrawal requests placed by the currently authenticated user.
 * @returns {Promise<Array<{
 *   id: number,
 *   user_id: number,
 *   amount: number,
 *   bank_code: string,
 *   bank_name: string,
 *   account_number: string,
 *   account_name: string,
 *   transfer_code: string,
 *   status: string,
 *   created_at: string,
 *   updated_at: string
 * }>>}
 */
export function getMyWithdrawalRequests() {
  return get('/api/referrals/withdraw/my-requests');
}
