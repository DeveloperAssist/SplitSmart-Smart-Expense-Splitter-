import axios from 'axios';
import useStore from '../store/useStore';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = useStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// Groups APIs
export const groupsAPI = {
  getAll: () => api.get('/groups'),
  getById: (id) => api.get(`/groups/${id}`),
  create: (data) => api.post('/groups', data),
  delete: (id) => api.delete(`/groups/${id}`),
  addMember: (groupId, data) => api.post(`/groups/${groupId}/members`, data),
  removeMember: (groupId, userId) =>
    api.delete(`/groups/${groupId}/members/${userId}`),
};

// Expenses APIs
export const expensesAPI = {
  getByGroup: (groupId) => api.get(`/groups/${groupId}/expenses`),
  create: (groupId, data) => api.post(`/groups/${groupId}/expenses`, data),
  delete: (groupId, expenseId) =>
    api.delete(`/groups/${groupId}/expenses/${expenseId}`),
};

// Settlements APIs
export const settlementsAPI = {
  getByGroup: (groupId) => api.get(`/groups/${groupId}/settlements`),
  settle: (settlementId) => api.post(`/settlements/${settlementId}/settle`),
};

// Analytics APIs
export const analyticsAPI = {
  monthly: (params) => api.get('/analytics/monthly', { params }),
  category: (params) => api.get('/analytics/category', { params }),
  overview: () => api.get('/analytics/overview'),
};

export default api;
