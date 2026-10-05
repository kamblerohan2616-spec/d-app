import api from './client';

export const compatibilityApi = {
  /**
   * Get compatibility score between the current user and a target user.
   * Returns { score, whyConnect, distanceKm, label }
   */
  getScore: async (targetUserId) => {
    return api.get(`/compatibility/${targetUserId}`);
  },

  getMyQuestionnaire: async () => {
    return api.get('/compatibility/questionnaire/me');
  },

  saveMyQuestionnaire: async (data) => {
    return api.post('/compatibility/questionnaire/me', data);
  },
};

export default compatibilityApi;