import api from './axios';

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me:       ()     => api.get('/auth/me'),
};

// ─── Mental Health ────────────────────────────────────────────────────────────
export const mentalAPI = {
  getQuestions: (type) => api.get(`/mental/questions/${type}`),
  assess:       (data) => api.post('/mental/assess', data),
  history:      ()     => api.get('/mental/history'),
};

// ─── Resume ───────────────────────────────────────────────────────────────────
export const resumeAPI = {
  upload:  (formData) => api.post('/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  }),
  list:    ()     => api.get('/resume'),
  getById: (id)   => api.get(`/resume/${id}`),
};

// ─── Electives ────────────────────────────────────────────────────────────────
export const electivesAPI = {
  recommend: (data) => api.post('/electives/recommend', data),
  list:      ()     => api.get('/electives'),
  history:   ()     => api.get('/electives/history'),
};

// ─── Chat ─────────────────────────────────────────────────────────────────────
export const chatAPI = {
  createSession: (title) => api.post('/chat/session', { title }),
  getSessions:   ()       => api.get('/chat/sessions'),
  getSession:    (id)     => api.get(`/chat/session/${id}`),
  sendMessage:   (data)   => api.post('/chat/message', data),
  deleteSession: (id)     => api.delete(`/chat/session/${id}`),
};
