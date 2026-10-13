/**
 * Let's Meet Centralized API Client
 * Connects to Spring Boot backend at http://localhost:8081/api
 */

const BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || '/api';

class ApiClient {
  constructor() {
    this.baseUrl = BASE_URL;
  }

  getToken() {
    return localStorage.getItem('letsmeet_token') || localStorage.getItem('amoria_token');
  }

  setToken(token) {
    if (token) {
      localStorage.setItem('letsmeet_token', token);
      localStorage.removeItem('amoria_token');
    } else {
      localStorage.removeItem('letsmeet_token');
      localStorage.removeItem('amoria_token');
    }
  }

  getRefreshToken() {
    return localStorage.getItem('letsmeet_refresh_token') || localStorage.getItem('amoria_refresh_token');
  }

  setRefreshToken(token) {
    if (token) {
      localStorage.setItem('letsmeet_refresh_token', token);
      localStorage.removeItem('amoria_refresh_token');
    } else {
      localStorage.removeItem('letsmeet_refresh_token');
      localStorage.removeItem('amoria_refresh_token');
    }
  }

  clearAuth() {
    localStorage.removeItem('letsmeet_token');
    localStorage.removeItem('letsmeet_refresh_token');
    localStorage.removeItem('letsmeet_user');
    localStorage.removeItem('amoria_token');
    localStorage.removeItem('amoria_refresh_token');
    localStorage.removeItem('amoria_user');
  }

  async request(endpoint, options = {}) {
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`;
    const token = this.getToken();

    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'ngrok-skip-browser-warning': 'true',
      ...options.headers,
    };

    if (token && !headers.Authorization) {
      headers.Authorization = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);

      // Handle 401 Unauthorized - attempt token refresh if available
      if (response.status === 401 && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/refresh')) {
        const refreshed = await this.tryRefreshToken();
        if (refreshed) {
          // Retry original request with new token
          headers.Authorization = `Bearer ${this.getToken()}`;
          const retryResponse = await fetch(url, { ...config, headers });
          return this.handleResponse(retryResponse);
        } else {
          this.clearAuth();
          window.dispatchEvent(new CustomEvent('letsmeet_auth_expired'));
        }
      }

      return await this.handleResponse(response);
    } catch (err) {
      console.error(`API Error [${options.method || 'GET'} ${endpoint}]:`, err);
      return {
        success: false,
        message: err.message || "Connection to Let's Meet secure network failed.",
        error: err,
      };
    }
  }

  async handleResponse(response) {
    const contentType = response.headers.get('content-type');
    let data = null;

    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = text ? { message: text } : {};
    }

    if (!response.ok) {
      const STATUS_MESSAGES = {
        400: 'Invalid request. Please check your input.',
        401: 'Session expired. Please log in again.',
        403: 'You are not allowed to perform this action.',
        404: 'Resource unavailable.',
        409: 'Already processed / conflict.',
        422: 'Validation error. Please verify the provided details.',
        429: 'Too many requests. Please wait a moment and retry.',
        500: 'Something went wrong on the server. Please retry.',
      };

      const errorMsg = data?.message || STATUS_MESSAGES[response.status] || `Server returned HTTP ${response.status}`;
      return {
        success: false,
        status: response.status,
        code: data?.code || 'ERROR',
        message: errorMsg,
        errors: data?.data || null,
      };
    }

    return {
      success: true,
      status: response.status,
      data: data?.data !== undefined ? data.data : data,
      message: data?.message || 'Success',
    };
  }

  async tryRefreshToken() {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return false;

    try {
      const res = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({ refreshToken }),
      });
      if (res.ok) {
        const body = await res.json();
        if (body?.data?.accessToken) {
          this.setToken(body.data.accessToken);
          if (body.data.refreshToken) {
            this.setRefreshToken(body.data.refreshToken);
          }
          return true;
        }
      }
    } catch (e) {
      console.warn('Failed to refresh auth token:', e);
    }
    return false;
  }

  get(endpoint, headers = {}) {
    return this.request(endpoint, { method: 'GET', headers });
  }

  post(endpoint, body, headers = {}) {
    return this.request(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(body || {}),
    });
  }

  put(endpoint, body, headers = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      headers,
      body: JSON.stringify(body || {}),
    });
  }

  delete(endpoint, headers = {}) {
    return this.request(endpoint, { method: 'DELETE', headers });
  }
}

export const api = new ApiClient();
export default api;
