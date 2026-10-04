import api from './client';

export const notificationApi = {
  getNotifications: async () => {
    return api.get('/notifications');
  },

  markAsRead: async (notificationId) => {
    return api.put(`/notifications/${notificationId}/read`, {});
  },

  markAllAsRead: async () => {
    return api.put('/notifications/read-all', {});
  },
};

export default notificationApi;
