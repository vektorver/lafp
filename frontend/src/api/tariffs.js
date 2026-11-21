import { request } from './client.js';

export const tariffsApi = {
  list: () => request('/tariffs'),
};
