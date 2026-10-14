import api from './client';

export const discoveryApi = {
  getCandidates: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.minAge) params.append('minAge', filters.minAge);
    if (filters.maxAge) params.append('maxAge', filters.maxAge);
    if (filters.gender) params.append('gender', filters.gender);
    if (filters.intention) params.append('intention', filters.intention);
    if (filters.maritalStatus) params.append('maritalStatus', filters.maritalStatus);
    if (filters.childrenStatus) params.append('childrenStatus', filters.childrenStatus);
    if (filters.remarriageTimeline) params.append('remarriageTimeline', filters.remarriageTimeline);
    if (filters.religion) params.append('religion', filters.religion);
    if (filters.distanceKm) params.append('distanceKm', filters.distanceKm);
    if (filters.section) params.append('section', filters.section);
    if (filters.allProfiles !== undefined) params.append('allProfiles', filters.allProfiles);
    if (filters.includeInteracted !== undefined) params.append('includeInteracted', filters.includeInteracted);

    const queryString = params.toString();
    const endpoint = queryString ? `/discovery?${queryString}` : '/discovery';
    return api.get(endpoint);
  },

  getDailyIntroductions: async () => {
    return api.get('/discover/daily');
  },

  like: async (userId, note = '') => {
    return api.post(`/interactions/${userId}/like`, { note });
  },

  pass: async (userId) => {
    return api.post(`/interactions/${userId}/pass`, {});
  },

  unlike: async (userId) => {
    return api.delete(`/interactions/${userId}/like`);
  },
};

export default discoveryApi;