import { pgrst } from './lib/postgrest.js';

export async function find(id) {
  const rows = await pgrst(
    `/analyses?id=eq.${encodeURIComponent(id)}` +
      '&select=id,status,pipeline,file:files(original_name,mime_type,storage_key)&limit=1',
  );
  return rows[0] || null;
}

export function update(id, data) {
  return pgrst(`/analyses?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: data });
}
