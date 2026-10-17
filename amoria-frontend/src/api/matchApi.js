import api from './client';

export const matchApi = {
  getMatches: async () => {
    return api.get('/matches');
  },

  getMyMatches: async () => {
    return api.get('/matches');
  },

  getMatchById: async (matchId) => {
    return api.get(`/matches/${matchId}`);
  },
};

export default matchApi;

