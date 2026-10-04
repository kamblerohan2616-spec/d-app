import api from './client';

export const profileApi = {
  getMyProfile: async () => {
    return api.get('/profile/me');
  },

  updateMyProfile: async (profileData) => {
    return api.put('/profile/me', profileData);
  },

  getUserProfile: async (userId) => {
    return api.get(`/profile/${userId}`);
  },

  updatePreferences: async (preferencesData) => {
    return api.put('/profile/preferences', preferencesData);
  },

  addPhoto: async (photoData) => {
    return api.post('/profile/photos', photoData);
  },

  deletePhoto: async (photoId) => {
    return api.delete(`/profile/photos/${photoId}`);
  },

  setPrimaryPhoto: async (photoId) => {
    return api.put(`/profile/photos/${photoId}/primary`, {});
  },
};

export default profileApi;
