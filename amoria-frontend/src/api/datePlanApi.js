import api from './client';

export const datePlanApi = {
  proposeDate: async (data) => {
    return api.post('/dates/propose', data);
  },

  respondToDate: async (id, status, counterSuggestion = '') => {
    return api.put(`/dates/${id}/respond`, { status, counterSuggestion });
  },

  cancelDate: async (id) => {
    return api.put(`/dates/${id}/cancel`);
  },

  completeDate: async (id) => {
    return api.put(`/dates/${id}/complete`);
  },

  submitFeedback: async (id, feedbackOrData, maybeNotes = '') => {
    let feedback = feedbackOrData;
    let privateNotes = maybeNotes;
    if (typeof feedbackOrData === 'object' && feedbackOrData !== null) {
      feedback = feedbackOrData.feedback || feedbackOrData.rating || '';
      privateNotes = feedbackOrData.privateNotes || maybeNotes || '';
    }
    return api.post(`/dates/${id}/feedback`, { feedback, privateNotes });
  },

  getMyDates: async () => {
    return api.get('/dates/my-dates');
  },

  getDateForMatch: async (matchId) => {
    return api.get(`/dates/match/${matchId}`);
  },
};

export default datePlanApi;
