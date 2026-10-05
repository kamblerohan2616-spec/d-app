import api from './client';

export const favoriteApi = {
  addFavorite: async (targetUserId) => {
    return api.post(`/favorites/${targetUserId}`);
  },

  removeFavorite: async (targetUserId) => {
    return api.delete(`/favorites/${targetUserId}`);
  },

  checkFavorite: async (targetUserId) => {
    return api.get(`/favorites/check/${targetUserId}`);
  },

  getFavorites: async (page = 0, size = 20) => {
    return api.get(`/favorites?page=${page}&size=${size}`);
  },
};

export default favoriteApi;