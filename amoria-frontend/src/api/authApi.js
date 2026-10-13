import api from './client';

export const authApi = {
  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.success && res.data?.accessToken) {
      api.setToken(res.data.accessToken);
      if (res.data.refreshToken) {
        api.setRefreshToken(res.data.refreshToken);
      }
      if (res.data.user) {
        localStorage.setItem('letsmeet_user', JSON.stringify(res.data.user));
        localStorage.removeItem('amoria_user');
      }
    }
    return res;
  },

  register: async (registrationData) => {
    const res = await api.post('/auth/register', registrationData);
    if (res.success && res.data?.accessToken) {
      api.setToken(res.data.accessToken);
      if (res.data.refreshToken) {
        api.setRefreshToken(res.data.refreshToken);
      }
      if (res.data.user) {
        localStorage.setItem('letsmeet_user', JSON.stringify(res.data.user));
        localStorage.removeItem('amoria_user');
      }
    }
    return res;
  },

  getMe: async () => {
    return api.get('/auth/me');
  },

  logout: async () => {
    try {
      await api.post('/auth/logout', {});
    } finally {
      api.clearAuth();
    }
  },

  forgotPassword: async (email) => {
    return api.post('/auth/forgot-password', { email });
  },

  resetPassword: async (token, newPassword) => {
    return api.post('/auth/reset-password', { token, newPassword });
  },

  sendOtp: async (phoneNumber) => {
    return api.post('/auth/otp/send', { phoneNumber });
  },

  verifyOtp: async (phoneNumber, otp) => {
    const res = await api.post('/auth/otp/verify', { phoneNumber, otp });
    if (res.success && res.data && res.data.accessToken) {
      api.setToken(res.data.accessToken);
      if (res.data.refreshToken) {
        api.setRefreshToken(res.data.refreshToken);
      }
      if (res.data.user) {
        localStorage.setItem('letsmeet_user', JSON.stringify(res.data.user));
        localStorage.removeItem('amoria_user');
      }
    }
    return res;
  },
};

export default authApi;
