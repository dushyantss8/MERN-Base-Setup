import adminApi from './client';

export const adminAuthApi = {
  login: (payload) => adminApi.post('/auth/login', payload),
  logout: () => adminApi.post('/auth/logout'),
  me: () => adminApi.get('/auth/me'),
};

export const adminDashboardApi = {
  getStats: () => adminApi.get('/dashboard/stats'),
  getRegistrationChart: (params) => adminApi.get('/dashboard/charts/registrations', { params }),
  getUsersByRoleChart: () => adminApi.get('/dashboard/charts/users-by-role'),
  getUsersByStatusChart: () => adminApi.get('/dashboard/charts/users-by-status'),
  getActivityChart: (params) => adminApi.get('/dashboard/charts/activity', { params }),
  getRecentRegistrations: (params) => adminApi.get('/dashboard/recent-registrations', { params }),
};

export const adminUsersApi = {
  list: (params) => adminApi.get('/users', { params }),
  getById: (id) => adminApi.get(`/users/${id}`),
  update: (id, payload) => adminApi.patch(`/users/${id}`, payload),
  remove: (id) => adminApi.delete(`/users/${id}`),
  bulk: (payload) => adminApi.post('/users/bulk', payload),
};

export const adminBlogsApi = {
  stats: () => adminApi.get('/blogs/stats'),
  list: (params) => adminApi.get('/blogs', { params }),
  getById: (id) => adminApi.get(`/blogs/${id}`),
  update: (id, payload) => adminApi.patch(`/blogs/${id}`, payload),
  remove: (id) => adminApi.delete(`/blogs/${id}`),
  publish: (id) => adminApi.post(`/blogs/${id}/publish`),
  unpublish: (id) => adminApi.post(`/blogs/${id}/unpublish`),
  bulk: (payload) => adminApi.post('/blogs/bulk', payload),
  listComments: (id, params) => adminApi.get(`/blogs/${id}/comments`, { params }),
};

export const adminCommentsApi = {
  list: (params) => adminApi.get('/comments', { params }),
  updateStatus: (commentId, status) => adminApi.patch(`/comments/${commentId}`, { status }),
  remove: (commentId) => adminApi.delete(`/comments/${commentId}`),
  bulk: (payload) => adminApi.post('/comments/bulk', payload),
};

export default {
  adminAuthApi,
  adminDashboardApi,
  adminUsersApi,
  adminBlogsApi,
  adminCommentsApi,
};
