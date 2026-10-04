import api from './client';

export const chatApi = {
  getMessages: async (matchId) => {
    return api.get(`/chats/${matchId}/messages`);
  },

  sendMessage: async (matchId, content, messageType = 'TEXT') => {
    return api.post(`/chats/${matchId}/messages`, { content, messageType });
  },

  markAsRead: async (matchId) => {
    return api.put(`/chats/${matchId}/read`, {});
  },
};

export default chatApi;
