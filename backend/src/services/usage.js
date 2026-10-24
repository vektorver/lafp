import { pgrst } from '../lib/postgrest.js';

function rpc(name, params) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null),
  );
  return pgrst(`/rpc/${name}?${query}`);
}

export async function report({ from, to, tz }) {
  const period = { p_from: from, p_to: to };
  const [[summary], byUser, byDay] = await Promise.all([
    rpc('usage_summary', period),
    rpc('usage_by_user', period),
    rpc('usage_by_day', { ...period, p_tz: tz }),
  ]);
  return { summary, byUser, byDay };
}
