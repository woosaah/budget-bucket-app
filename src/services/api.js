import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not already retried, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          const { accessToken } = response.data.data;
          localStorage.setItem('accessToken', accessToken);

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed - logout user
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: (refreshToken) => api.post('/auth/logout', { refreshToken }),
  getCurrentUser: () => api.get('/auth/me'),
  refreshToken: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
};

// Settings API
export const settingsAPI = {
  getSettings: () => api.get('/settings'),
  updateSettings: (data) => api.put('/settings', data),
};

// Buckets API
export const bucketsAPI = {
  getAllBuckets: () => api.get('/buckets'),
  getBucket: (id) => api.get(`/buckets/${id}`),
  createBucket: (data) => api.post('/buckets', data),
  updateBucket: (id, data) => api.put(`/buckets/${id}`, data),
  deleteBucket: (id) => api.delete(`/buckets/${id}`),
};

// Transactions API (ready for when backend is complete)
export const transactionsAPI = {
  getAllTransactions: (params) => api.get('/transactions', { params }),
  getTransaction: (id) => api.get(`/transactions/${id}`),
  createTransaction: (data) => api.post('/transactions', data),
  updateTransaction: (id, data) => api.put(`/transactions/${id}`, data),
  deleteTransaction: (id) => api.delete(`/transactions/${id}`),
  getRecentTransactions: () => api.get('/transactions/recent'),
  importCSV: (formData) => api.post('/transactions/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

// Periods API (ready for when backend is complete)
export const periodsAPI = {
  getAllPeriods: () => api.get('/periods'),
  getCurrentPeriod: () => api.get('/periods/current'),
  getPeriod: (id) => api.get(`/periods/${id}`),
  createPeriod: (data) => api.post('/periods', data),
  advancePeriod: () => api.post('/periods/advance'),
  getPeriodSummary: (id) => api.get(`/periods/${id}/summary`),
  previewNextPeriod: () => api.get('/periods/next'),
};

// Accounts API (ready for when backend is complete)
export const accountsAPI = {
  getAllAccounts: () => api.get('/accounts'),
  getAccount: (id) => api.get(`/accounts/${id}`),
  createAccount: (data) => api.post('/accounts', data),
  updateAccount: (id, data) => api.put(`/accounts/${id}`, data),
  deleteAccount: (id) => api.delete(`/accounts/${id}`),
  getAccountBalance: (id) => api.get(`/accounts/${id}/balance`),
};

// Analytics API (ready for when backend is complete)
export const analyticsAPI = {
  getSummary: () => api.get('/analytics/summary'),
  getTrends: (params) => api.get('/analytics/trends', { params }),
  getSpendingByBucket: () => api.get('/analytics/by-bucket'),
  getSpendingByAccount: () => api.get('/analytics/by-account'),
  getBudgetComparison: () => api.get('/analytics/comparison'),
  getTopMerchants: (params) => api.get('/analytics/top-merchants', { params }),
};

export default api;
