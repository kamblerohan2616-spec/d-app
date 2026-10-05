import api from './client';

export const visitorApi = {
  recordVisit: async (visitedUserId) => {
    return api.post(`/visitors/${visitedUserId}`);
  },

  getVisitors: async (page = 0, size = 20) => {
    return api.get(`/visitors?page=${page}&size=${size}`);
  },
};

export default visitorApi;