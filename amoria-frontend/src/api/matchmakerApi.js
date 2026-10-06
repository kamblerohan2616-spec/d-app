import api from './client';

export const matchmakerApi = {
  requestAssistance: async (data) => {
    return api.post('/matchmaker/request', data);
  },

  getMyRequest: async () => {
    return api.get('/matchmaker/my-request');
  },

  getMyRecommendations: async () => {
    return api.get('/matchmaker/recommendations');
  },

  respondToRecommendation: async (recommendationId, action) => {
    return api.post(`/matchmaker/recommendations/${recommendationId}/respond?action=${action}`);
  },

  getProfileCoachEvaluation: async () => {
    return api.get('/profile-coach/evaluate');
  },
};

export default matchmakerApi;
