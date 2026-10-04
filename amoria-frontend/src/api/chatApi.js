import api from './client';

export const chatApi = {
  getMessages: async (matchId, page = 0, size = 50) => {
    return api.get(`/chats/${matchId}/messages?page=${page}&size=${size}`);
  },

  sendMessage: async (matchId, content, messageType = 'TEXT') => {
    return api.post(`/chats/${matchId}/messages`, { content, messageType });
  },

  markAsRead: async (matchId) => {
    return api.put(`/chats/${matchId}/read`, {});
  },
};

export default chatApi;
