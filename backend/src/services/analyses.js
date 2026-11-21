import { pgrst } from '../lib/postgrest.js';
import { publishAnalysis } from '../lib/queue.js';

export async function create({ chatId, fileId, tariff }) {
  const rows = await pgrst('/analyses?select=id', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: {
      chat_id: chatId,
      file_id: fileId,
      tariff_id: tariff.id,
      pipeline: tariff.pipeline,
      tariff_title: tariff.title,
      price_rub: tariff.price_rub,
    },
  });
  return rows[0];
}

function update(id, data) {
  return pgrst(`/analyses?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: data });
}

// Ставит анализ в очередь; если очередь недоступна, помечает его ошибкой
export async function enqueue(id) {
  try {
    await publishAnalysis(id);
  } catch (err) {
    console.error('enqueue failed:', err.message);
    await update(id, { status: 'failed', error: 'Сервис анализа недоступен, попробуйте позже' });
  }
}

export async function restart(id) {
  await update(id, { status: 'pending', error: null, result: null, attempts: 0 });
  await enqueue(id);
}
