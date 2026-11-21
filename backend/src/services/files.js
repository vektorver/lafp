import { pgrst } from '../lib/postgrest.js';
import { storage } from '../lib/storage.js';

const FIELDS = 'id,chat_id,original_name,mime_type,size,created_at';

export async function create(data) {
  const rows = await pgrst(`/files?select=${FIELDS}`, {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: data,
  });
  return rows[0];
}

export function listAll() {
  return pgrst(
    `/files?select=${FIELDS},user:users(id,name,email),` +
      'analysis:analyses(status,tariff_title,price_rub,input_tokens,output_tokens,cost_rub)&order=created_at.desc',
  );
}

export async function storageKeys(filter) {
  const rows = await pgrst(`/files?${filter}&select=storage_key`);
  return rows.map((r) => r.storage_key);
}

export async function remove(id) {
  const rows = await pgrst(`/files?id=eq.${encodeURIComponent(id)}&select=storage_key`, {
    method: 'DELETE',
    headers: { Prefer: 'return=representation' },
  });
  await storage.removeMany(rows.map((r) => r.storage_key));
  return rows.length > 0;
}
