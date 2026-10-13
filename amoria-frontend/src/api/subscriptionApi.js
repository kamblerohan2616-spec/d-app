import api from './client';

export const subscriptionApi = {
  getPlans: async () => {
    return api.get('/memberships/plans');
  },

  getMySubscription: async () => {
    return api.get('/memberships/current');
  },

  subscribe: async (planId, billingCycle = 'MONTHLY') => {
    return api.post('/memberships/subscribe', { planId, billingCycle });
  },

  cancelSubscription: async () => {
    return api.post('/memberships/cancel', {});
  },

  getMyPayments: async () => {
    return api.get('/memberships/payments');
  },

  /**
   * Customer submits their payment reference for admin verification.
   * This does NOT verify the payment or activate the subscription.
   * Payment status remains PENDING until admin reviews.
   */
  submitPaymentReference: async (paymentId, reference) => {
    return api.post(`/memberships/payments/${paymentId}/submit-reference`, { reference });
  },

  /**
   * Cryptographic verification of genuine Razorpay checkout payment for membership.
   * Activates membership subscription immediately upon cryptographic HMAC verification.
   */
  verifyPayment: async (paymentId, { providerOrderId, providerPaymentId, providerSignature }) => {
    return api.post(`/memberships/payments/${paymentId}/verify-payment`, {
      provider: 'RAZORPAY',
      providerOrderId,
      providerPaymentId,
      providerSignature,
    });
  },

  applyBoost: async (boostType = 'STANDARD', durationHours = 24) => {
    return api.post('/boosts', { boostType, durationHours });
  },

  getBoosts: async () => {
    return api.get('/boosts');
  },
};

export default subscriptionApi;
