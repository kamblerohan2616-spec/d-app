import api from './client';

export const meetupApi = {
  // Public & Member Discovery
  getCategories: async () => {
    return api.get('/meetups/categories');
  },

  getMeetups: async (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    });
    const qs = query.toString();
    return api.get(`/meetups${qs ? `?${qs}` : ''}`);
  },

  getFeaturedMeetups: async () => {
    return api.get('/meetups/featured');
  },

  getMeetupDetail: async (idOrSlug) => {
    return api.get(`/meetups/${idOrSlug}`);
  },

  // Member Booking & Ticketing
  checkout: async (meetupId, data) => {
    return api.post(`/meetups/${meetupId}/checkout`, data);
  },

  verifyPayment: async (bookingReference, data) => {
    return api.post(`/meetups/bookings/${bookingReference}/verify-payment`, data);
  },

  cancelBooking: async (bookingReference, reason = '') => {
    const qs = reason ? `?reason=${encodeURIComponent(reason)}` : '';
    return api.post(`/meetups/bookings/${bookingReference}/cancel${qs}`);
  },

  getBooking: async (bookingReference) => {
    return api.get(`/meetups/bookings/${bookingReference}`);
  },

  getMyBookings: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/meetups/my-bookings${query ? `?${query}` : ''}`);
  },

  getMyTickets: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/meetups/my-tickets${query ? `?${query}` : ''}`);
  },

  getTicket: async (ticketNumber) => {
    return api.get(`/meetups/tickets/${ticketNumber}`);
  },

  // Admin Console Operations
  getAdminOverview: async () => {
    return api.get('/admin/meetups/overview');
  },

  getAdminMeetups: async (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    });
    const qs = query.toString();
    return api.get(`/admin/meetups${qs ? `?${qs}` : ''}`);
  },

  createMeetup: async (data) => {
    return api.post('/admin/meetups', data);
  },

  getAdminMeetupDetail: async (id) => {
    return api.get(`/admin/meetups/${id}`);
  },

  updateMeetup: async (id, data) => {
    return api.put(`/admin/meetups/${id}`, data);
  },

  publishMeetup: async (id) => {
    return api.post(`/admin/meetups/${id}/publish`);
  },

  unpublishMeetup: async (id) => {
    return api.post(`/admin/meetups/${id}/unpublish`);
  },

  cancelMeetup: async (id, reason) => {
    return api.post(`/admin/meetups/${id}/cancel`, { reason });
  },

  addTicketType: async (meetupId, data) => {
    return api.post(`/admin/meetups/${meetupId}/ticket-types`, data);
  },

  updateTicketType: async (meetupId, ticketTypeId, data) => {
    return api.put(`/admin/meetups/${meetupId}/ticket-types/${ticketTypeId}`, data);
  },

  deleteTicketType: async (meetupId, ticketTypeId) => {
    return api.delete(`/admin/meetups/${meetupId}/ticket-types/${ticketTypeId}`);
  },

  getAttendees: async (meetupId, params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    });
    const qs = query.toString();
    return api.get(`/admin/meetups/${meetupId}/attendees${qs ? `?${qs}` : ''}`);
  },

  checkIn: async (meetupId, data) => {
    return api.post(`/admin/meetups/${meetupId}/check-in`, data);
  },

  processRefund: async (bookingReference, data) => {
    return api.post(`/admin/meetups/bookings/${bookingReference}/refund`, data);
  },
};

export default meetupApi;
