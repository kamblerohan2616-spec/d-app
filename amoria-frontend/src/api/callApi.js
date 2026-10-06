import api from './client';

export const callApi = {
  initiateCall: async (matchId, callType = 'AUDIO') => {
    return api.post('/calls/initiate', { matchId, callType });
  },

  acceptCall: async (callUuid) => {
    return api.post(`/calls/${callUuid}/accept`, {});
  },

  rejectCall: async (callUuid, reason = null) => {
    return api.post(`/calls/${callUuid}/reject`, { reason });
  },

  cancelCall: async (callUuid) => {
    return api.post(`/calls/${callUuid}/cancel`, {});
  },

  endCall: async (callUuid, reason = null) => {
    return api.post(`/calls/${callUuid}/end`, { reason });
  },

  getIceServers: async () => {
    return api.get('/calls/ice-servers');
  },

  getActiveCall: async () => {
    return api.get('/calls/active');
  },

  getCallDetails: async (callUuid) => {
    return api.get(`/calls/${callUuid}`);
  },

  getMatchCallHistory: async (matchId, page = 0, size = 30) => {
    return api.get(`/calls/matches/${matchId}/history?page=${page}&size=${size}`);
  },
};

export default callApi;
