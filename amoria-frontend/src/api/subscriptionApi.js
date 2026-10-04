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

  applyBoost: async (boostType = 'STANDARD', durationHours = 24) => {
    return api.post('/boosts', { boostType, durationHours });
  },

  getBoosts: async () => {
    return api.get('/boosts');
  },
};

export default subscriptionApi;
