import api from './client';

export const adminApi = {
  getDashboard: async () => {
    return api.get('/admin/dashboard');
  },

  getUsers: async (page = 0, size = 20, search = '') => {
    const params = new URLSearchParams({ page, size });
    if (search) params.append('search', search);
    return api.get(`/admin/users?${params.toString()}`);
  },

  getUserById: async (userId) => {
    return api.get(`/admin/users/${userId}`);
  },

  updateUserStatus: async (userId, status) => {
    return api.put(`/admin/users/${userId}/status`, { status });
  },

  getVerifications: async () => {
    return api.get('/admin/verifications');
  },

  approveVerification: async (verificationId) => {
    return api.put(`/admin/verifications/${verificationId}/approve`, {});
  },

  rejectVerification: async (verificationId, reason) => {
    return api.put(`/admin/verifications/${verificationId}/reject`, { reason });
  },

  getReports: async () => {
    return api.get('/admin/reports');
  },

  resolveReport: async (reportId, resolution, actionTaken = 'NONE') => {
    return api.put(`/admin/reports/${reportId}/resolve`, { resolution, actionTaken });
  },
};

export default adminApi;
