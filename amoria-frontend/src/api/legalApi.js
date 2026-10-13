import { api } from './client';

export const legalApi = {
  // Public metadata (company legal details, grievance officer, policy versions)
  getMetadata: async () => {
    return await api.get('/legal/metadata');
  },

  // File statutory grievance under IT Rules 2021 Rule 3(2)
  submitGrievance: async (payload) => {
    return await api.post('/legal/grievance', payload);
  },

  // Submit Data Principal rights request under DPDP Act 2023 Sec 12
  submitPrivacyRequest: async (payload) => {
    return await api.post('/legal/privacy-request', payload);
  },

  // Record affirmative policy consent
  recordConsent: async (policyType, policyVersion, action = 'ACCEPTED') => {
    return await api.post('/legal/consent', {
      policyType,
      policyVersion,
      action,
    });
  },

  // Fetch current user consent history
  getConsentHistory: async () => {
    return await api.get('/legal/consents');
  },

  // Admin: Get all grievance tickets
  getAdminGrievances: async (page = 0, size = 20) => {
    return await api.get(`/admin/grievances?page=${page}&size=${size}`);
  },

  // Admin: Resolve grievance ticket
  resolveGrievance: async (ticketNumber, resolutionNotes, status = 'RESOLVED') => {
    return await api.post(`/admin/grievances/${ticketNumber}/resolve`, {
      resolutionNotes,
      status,
    });
  },

  // Admin: Get privacy requests
  getAdminPrivacyRequests: async (page = 0, size = 20) => {
    return await api.get(`/admin/privacy-requests?page=${page}&size=${size}`);
  },

  // Admin: Process privacy request
  processPrivacyRequest: async (requestNumber, resolutionNotes, status = 'COMPLETED') => {
    return await api.post(`/admin/privacy-requests/${requestNumber}/process`, {
      resolutionNotes,
      status,
    });
  },
};

export default legalApi;
