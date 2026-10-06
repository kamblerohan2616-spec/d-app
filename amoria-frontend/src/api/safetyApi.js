import api from './client';

export const safetyApi = {
  blockUser: async (userId, reason = 'No longer interested') => {
    return api.post(`/safety/block/${userId}`, { reason });
  },

  unblockUser: async (userId) => {
    return api.delete(`/safety/block/${userId}`);
  },

  getBlockedUsers: async () => {
    return api.get('/safety/blocked');
  },

  reportUser: async (reportData) => {
    return api.post('/safety/report', reportData);
  },

  submitVerification: async (verificationData) => {
    return api.post('/safety/verify', {
      idType: verificationData.idType || verificationData.documentType,
      idHash: verificationData.idHash || verificationData.documentNumber,
      documentType: verificationData.documentType || verificationData.idType,
      documentNumber: verificationData.documentNumber || verificationData.idHash,
      selfieUrl: verificationData.selfieUrl || null,
    });
  },

  getVerificationStatus: async () => {
    return api.get('/safety/verification-status');
  },
};

export default safetyApi;
