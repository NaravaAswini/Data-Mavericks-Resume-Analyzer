import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Attach Authorization Token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
};

export const resumeAPI = {
  upload: (formData) => api.post('/resumes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAll: () => api.get('/resumes'),
  getById: (id) => api.get(`/resumes/${id}`),
};

export const jobAPI = {
  create: (jobData) => api.post('/jobs', jobData),
  getAll: () => api.get('/jobs'),
  getById: (id) => api.get(`/jobs/${id}`),
};

export const analysisAPI = {
  analyze: (data) => api.post('/analysis', data),
  getHistory: () => api.get('/analysis/history'),
  getById: (id) => api.get(`/analysis/${id}`),
  downloadReport: (id) => api.get(`/reports/${id}`, { responseType: 'blob' }),
  downloadTailoredResume: (id) => api.get(`/reports/${id}/tailored-resume`, { responseType: 'blob' }),
};

export const recruiterAPI = {
  bulkAnalyze: (formData) => api.post('/recruiter/bulk-analyze', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getCandidates: (jobId) => api.get('/recruiter/candidates', { params: { job_id: jobId } }),
  getAnalytics: () => api.get('/recruiter/analytics'),
};

export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  getAnalytics: () => api.get('/admin/analytics'),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
};

export default api;
