import api from './client';

export const connectionApi = {
  /**
   * Get free connection quota, usage count, remaining quota, and membership tier
   */
  getUsage: async () => {
    return api.get('/connections/usage');
  },

  /**
   * Send a connection request to a candidate (enforces 5 free limit or active Premium)
   */
  sendRequest: async (targetUserId, note = '') => {
    return api.post('/connections/request', { targetUserId, note });
  },

  /**
   * Get verified membership status and subscription tier
   */
  getMembershipStatus: async () => {
    return api.get('/memberships/status');
  },
};

export default connectionApi;
