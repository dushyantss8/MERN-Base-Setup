import api from './client';

export const blogApi = {
  // Public
  list: (params) => api.get('/blogs', { params }),
  meta: () => api.get('/blogs/meta'),
  getBySlug: (slug) => api.get(`/blogs/slug/${slug}`),

  // Authenticated (owner)
  listMine: (params) => api.get('/blogs/me', { params }),
  getMine: (id) => api.get(`/blogs/me/${id}`),
  create: (payload) => api.post('/blogs/me', payload),
  update: (id, payload) => api.patch(`/blogs/me/${id}`, payload),
  remove: (id) => api.delete(`/blogs/me/${id}`),
  publish: (id) => api.post(`/blogs/me/${id}/publish`),
  unpublish: (id) => api.post(`/blogs/me/${id}/unpublish`),
  archive: (id) => api.post(`/blogs/me/${id}/archive`),
  uploadFeatured: (id, formData) => api.post(`/blogs/me/${id}/featured-image`, formData),
  uploadContentImage: (id, formData) => api.post(`/blogs/me/${id}/content-image`, formData),
  listComments: (slug, params) => api.get(`/blogs/slug/${slug}/comments`, { params }),
  addComment: (slug, payload) => api.post(`/blogs/slug/${slug}/comments`, payload),
};

export default blogApi;
