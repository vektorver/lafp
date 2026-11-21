import { request } from './client.js';

export const chatsApi = {
  list: () => request('/chats'),
  get: (id) => request(`/chats/${id}`),
  remove: (id) => request(`/chats/${id}`, { method: 'DELETE' }),
  retryAnalysis: (chatId, analysisId) =>
    request(`/chats/${chatId}/analyses/${analysisId}/retry`, { method: 'POST' }),
  upload: (file, tariffId) => {
    const body = new FormData();
    body.append('tariffId', tariffId);
    body.append('file', file);
    return request('/chats', { method: 'POST', body });
  },
};
