import api from './client';

export const subscriptionApi = {
  getPlans: async () => {
    return api.get('/memberships/plans');
  },

  getMySubscription: async () => {
    return api.get('/memberships/current');
  },

  subscribe: async (planOrParams, billingCycle = 'MONTHLY') => {
    if (typeof planOrParams === 'object' && planOrParams !== null) {
      return api.post('/memberships/subscribe', planOrParams);
    }
    return api.post('/memberships/subscribe', { planId: planOrParams, billingCycle });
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

  /**
   * UPI QR Payment Flow: Initiate payment request.
   */
  createPaymentRequest: async (params = {}) => {
    return api.post('/memberships/payment-requests', params);
  },

  /**
   * UPI QR Payment Flow: Check payment status by unique reference ID.
   */
  getPaymentStatus: async (referenceId) => {
    return api.get(`/memberships/payment-status/${referenceId}`);
  },

  /**
   * UPI QR Payment Flow: Member confirms payment completed with UTR reference.
   */
  confirmPayment: async (referenceId, customerReference) => {
    return api.post(`/memberships/payment-requests/${referenceId}/confirm`, { customerReference });
  },

  /**
   * PhonePe Standard Checkout V2: Initiate payment order.
   * Redirects customer to PhonePe hosted checkout.
   */
  initiatePhonePePayment: async (params = {}) => {
    return api.post('/payments/phonepe/initiate', params);
  },

  /**
   * PhonePe Standard Checkout V2: Retrieve live status of an order.
   */
  getPhonePePaymentStatus: async (orderId) => {
    return api.get(`/payments/phonepe/status/${orderId}`);
  },

  applyBoost: async (boostType = 'STANDARD', durationHours = 24) => {
    return api.post('/boosts', { boostType, durationHours });
  },

  getBoosts: async () => {
    return api.get('/boosts');
  },
};

export default subscriptionApi;
