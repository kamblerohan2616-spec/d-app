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

  uploadPhoto: async (file, isPrimary = false, isPrivate = false, explicitToken = null) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('isPrimary', isPrimary);
    formData.append('isPrivate', isPrivate);

    const token = explicitToken || api.getToken();
    try {
      const res = await fetch(`${api.baseUrl}/profile/photos/upload`, {
        method: 'POST',
        headers: {
          'ngrok-skip-browser-warning': 'true',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          message: data?.message || `Upload failed with HTTP ${res.status}`,
          errors: data?.errors || null,
        };
      }
      return data || { success: true };
    } catch (err) {
      return {
        success: false,
        status: 0,
        message: err.message || 'Network error during photo upload',
      };
    }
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