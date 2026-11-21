import { request } from './client.js';

export const adminApi = {
  users: () => request('/admin/users'),
  removeUser: (id) => request(`/admin/users/${id}`, { method: 'DELETE' }),
  files: () => request('/admin/files'),
  removeFile: (id) => request(`/admin/files/${id}`, { method: 'DELETE' }),
  usage: (params) => request(`/admin/usage?${new URLSearchParams(params)}`),
  pipelines: () => request('/admin/pipelines'),
  tariffs: () => request('/admin/tariffs'),
  createTariff: (data) => request('/admin/tariffs', { method: 'POST', body: data }),
  updateTariff: (id, data) => request(`/admin/tariffs/${id}`, { method: 'PUT', body: data }),
  removeTariff: (id) => request(`/admin/tariffs/${id}`, { method: 'DELETE' }),
};
