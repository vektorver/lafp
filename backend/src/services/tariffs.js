import { pgrst, PostgrestError } from '../lib/postgrest.js';
import { HttpError } from '../lib/http-error.js';

const FIELDS = 'id,pipeline,title,description,price_rub,created_at,updated_at';
const MAX_PRICE = 9_999_999_999.99;

export function listPipelines() {
  return pgrst('/pipelines?select=code,description&order=code');
}

export function list() {
  return pgrst(`/tariffs?select=${FIELDS}&order=price_rub,created_at`);
}

export async function find(id) {
  const rows = await pgrst(`/tariffs?id=eq.${encodeURIComponent(id)}&select=${FIELDS}&limit=1`);
  return rows[0] || null;
}

// Проверка и нормализация данных тарифа из запроса
export function parse(body) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title || title.length > 100) throw new HttpError(400, 'Укажите название тарифа (до 100 символов)');

  const description = typeof body.description === 'string' ? body.description.trim() : '';
  if (description.length > 255) throw new HttpError(400, 'Описание не длиннее 255 символов');

  const pipeline = typeof body.pipeline === 'string' ? body.pipeline : '';
  if (!pipeline) throw new HttpError(400, 'Выберите пайплайн');

  const price = typeof body.price_rub === 'string'
    ? Number(body.price_rub.replace(',', '.').replace(/\s/g, ''))
    : body.price_rub;
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0 || price > MAX_PRICE) {
    throw new HttpError(400, 'Некорректная цена');
  }

  return {
    title,
    description: description || null,
    pipeline,
    price_rub: Math.round(price * 100) / 100,
  };
}

async function write(path, method, data) {
  try {
    const rows = await pgrst(path, {
      method,
      headers: { Prefer: 'return=representation' },
      body: data,
    });
    return rows[0] || null;
  } catch (err) {
    // Нарушение FK: пайплайна нет в справочнике
    if (err instanceof PostgrestError && err.code === '23503') {
      throw new HttpError(400, 'Пайплайн не найден');
    }
    throw err;
  }
}

export function create(data) {
  return write(`/tariffs?select=${FIELDS}`, 'POST', data);
}

export function update(id, data) {
  return write(`/tariffs?id=eq.${encodeURIComponent(id)}&select=${FIELDS}`, 'PATCH', data);
}

export async function remove(id) {
  const rows = await pgrst(`/tariffs?id=eq.${encodeURIComponent(id)}&select=id`, {
    method: 'DELETE',
    headers: { Prefer: 'return=representation' },
  });
  return rows.length > 0;
}
