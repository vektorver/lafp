import { request } from './client.js';

export const profileApi = {
  rename: (name) => request('/profile', { method: 'PATCH', body: { name } }),
  changePassword: (currentPassword, newPassword) =>
    request('/profile/password', { method: 'POST', body: { currentPassword, newPassword } }),
  uploadAvatar: (blob) => {
    const form = new FormData();
    form.append('avatar', blob, 'avatar');
    return request('/profile/avatar', { method: 'PUT', body: form });
  },
  removeAvatar: () => request('/profile/avatar', { method: 'DELETE' }),
};
