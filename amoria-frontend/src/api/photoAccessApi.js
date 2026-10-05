import api from './client';

export const photoAccessApi = {
  requestAccess: async (targetUserId) => {
    return api.post(`/photos/access/request/${targetUserId}`);
  },

  respondToRequest: async (requestId, status) => {
    return api.put(`/photos/access/${requestId}/respond`, { status });
  },

  getReceivedRequests: async () => {
    return api.get('/photos/access/received');
  },

  getSentRequests: async () => {
    return api.get('/photos/access/sent');
  },

  checkAccess: async (targetUserId) => {
    return api.get(`/photos/access/check/${targetUserId}`);
  },
};

export default photoAccessApi;