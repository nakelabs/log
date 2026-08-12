/**
 * Payment service layer.
 * Wraps the /api/payments/initialize endpoint and provides a helper
 * to redirect the user to the Paystack checkout page.
 */

import { initializePayment } from './api.js';

export const PLANS = {
  MONTHLY: 'Monthly Pass',
  OPTIMIZATION: 'Optimization bundle',
};

/**
 * Initialize a payment for a given plan and redirect the user to Paystack.
 *
 * @param {'Monthly Pass' | 'Optimization bundle'} plan
 * @returns {Promise<{ success: boolean, authorization_url: string, reference: string }>}
 *
 * @example
 * import { startPayment, PLANS } from './payment.js';
 *
 * const result = await startPayment(PLANS.MONTHLY);
 * // User is redirected; result is returned for callers that want the reference.
 */
export async function startPayment(plan) {
  const result = await initializePayment({ plan });

  if (result?.success && result?.authorization_url) {
    // Redirect to Paystack checkout in the same tab
    window.location.href = result.authorization_url;
  }

  return result;
}
