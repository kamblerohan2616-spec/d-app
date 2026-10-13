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

  resolveReport: async (reportId, action = 'WARNING_ISSUED', notes = '') => {
    return api.put(`/admin/reports/${reportId}/resolve`, { action, notes });
  },

  // Payment management (ADMIN ONLY)
  getPayments: async (page = 0, size = 20) => {
    return api.get(`/admin/payments?page=${page}&size=${size}`);
  },

  verifyPayment: async (paymentId, transactionId = null) => {
    return api.put(`/admin/payments/${paymentId}/verify`, transactionId ? { transactionId } : {});
  },

  rejectPayment: async (paymentId, reason = '') => {
    return api.put(`/admin/payments/${paymentId}/reject`, { reason });
  },

  refundPayment: async (paymentId, reason = '') => {
    return api.post(`/admin/payments/${paymentId}/refund`, { reason });
  },

  getAuditLogs: async (page = 0, size = 20) => {
    return api.get(`/admin/audit-logs?page=${page}&size=${size}`);
  },

  // Matchmaker queue administration
  getMatchmakerRequests: async (page = 0, size = 20) => {
    return api.get(`/admin/matchmaker/requests?page=${page}&size=${size}`);
  },

  assignMatchmaker: async (requestId, matchmakerId) => {
    return api.put(`/admin/matchmaker/requests/${requestId}/assign?matchmakerId=${matchmakerId}`);
  },

  recommendCandidate: async (data) => {
    return api.post('/admin/matchmaker/recommend', data);
  },

  getSettings: async () => {
    return api.get('/admin/settings');
  },

  updateSettings: async (settings) => {
    return api.put('/admin/settings', settings);
  },
};

export default adminApi;