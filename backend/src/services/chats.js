import { pgrst } from '../lib/postgrest.js';
import { storage } from '../lib/storage.js';
import * as files from './files.js';

const FILE_FIELDS = 'id,original_name,mime_type,size,created_at';
const LIST_SELECT = `id,title,created_at,files(${FILE_FIELDS}),analyses(id,status)`;
const SELECT =
  `id,title,created_at,files(${FILE_FIELDS}),` +
  'analyses(id,file_id,status,result,error,tariff_title,price_rub,created_at,completed_at)';

export function listByUser(userId) {
  return pgrst(
    `/chats?user_id=eq.${encodeURIComponent(userId)}&select=${LIST_SELECT}&order=created_at.desc`,
  );
}

export async function findForUser(id, userId) {
  const rows = await pgrst(
    `/chats?id=eq.${encodeURIComponent(id)}&user_id=eq.${encodeURIComponent(userId)}&select=${SELECT}&limit=1`,
  );
  return rows[0] || null;
}

export async function create({ userId, title }) {
  const rows = await pgrst('/chats?select=id,title,created_at', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: { user_id: userId, title },
  });
  return rows[0];
}

// Удаляет чат вместе с файлами в хранилище
export async function removeForUser(id, userId) {
  const filter = `id=eq.${encodeURIComponent(id)}&user_id=eq.${encodeURIComponent(userId)}`;
  const keys = await files.storageKeys(`chat_id=eq.${encodeURIComponent(id)}`);
  const rows = await pgrst(`/chats?${filter}&select=id`, {
    method: 'DELETE',
    headers: { Prefer: 'return=representation' },
  });
  if (!rows.length) return false;
  await storage.removeMany(keys);
  return true;
}

export async function removeById(id) {
  await pgrst(`/chats?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
}
