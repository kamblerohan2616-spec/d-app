import api from './client';

export const profileApi = {
  getMyProfile: async () => {
    return api.get('/profile/me');
  },

  updateMyProfile: async (profileData) => {
    return api.put('/profile/me', profileData);
  },

  deleteAccount: async () => {
    return api.delete('/profile/me');
  },

  getUserProfile: async (userId) => {
    return api.get(`/profile/${userId}`);
  },

  updatePreferences: async (preferencesData) => {
    return api.put('/profile/preferences', preferencesData);
  },

  uploadPhoto: async (file, isPrimary = false, isPrivate = false) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('isPrimary', isPrimary);
    formData.append('isPrivate', isPrivate);

    const token = api.getToken();
    const res = await fetch(`${api.baseUrl}/profile/photos/upload`, {
      method: 'POST',
      headers: {
        'ngrok-skip-browser-warning': 'true',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });
    return res.json();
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