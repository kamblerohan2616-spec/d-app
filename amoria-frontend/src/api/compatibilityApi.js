import api from './client';

export const compatibilityApi = {
  /**
   * Get compatibility score between the current user and a target user.
   * Returns { score, whyConnect, distanceKm, label }
   */
  getScore: async (targetUserId) => {
    return api.get(`/compatibility/${targetUserId}`);
  },
};

export default compatibilityApi;
