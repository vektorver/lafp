import { Router } from 'express';
import * as users from '../services/users.js';
import * as files from '../services/files.js';
import * as usage from '../services/usage.js';
import * as tariffs from '../services/tariffs.js';
import { storage } from '../lib/storage.js';
import { HttpError } from '../lib/http-error.js';
import { wrap } from '../lib/wrap.js';
import { uuidParam } from '../lib/params.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.param('id', uuidParam('Не найдено'));

router.get('/users', wrap(async (req, res) => {
  res.json({ users: await users.list() });
}));

// Удаление пользователя вместе с его чатами и файлами
router.delete('/users/:id', wrap(async (req, res) => {
  if (req.params.id === req.userId) {
    throw new HttpError(400, 'Нельзя удалить собственную учётную запись');
  }
  const keys = await files.storageKeys(`user_id=eq.${req.params.id}`);
  const removed = await users.remove(req.params.id);
  if (!removed) throw new HttpError(404, 'Пользователь не найден');
  await storage.removeMany(removed.avatar_key ? [...keys, removed.avatar_key] : keys);
  res.status(204).end();
}));

router.get('/files', wrap(async (req, res) => {
  res.json({ files: await files.listAll() });
}));

function parseDate(value) {
  if (value === undefined) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new HttpError(400, 'Некорректная дата');
  return date.toISOString();
}

function parseTimeZone(value = 'UTC') {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return value;
  } catch {
    throw new HttpError(400, 'Некорректный часовой пояс');
  }
}

// Расход токенов и стоимость анализов за период
router.get('/usage', wrap(async (req, res) => {
  res.json(await usage.report({
    from: parseDate(req.query.from),
    to: parseDate(req.query.to),
    tz: parseTimeZone(req.query.tz),
  }));
}));

router.delete('/files/:id', wrap(async (req, res) => {
  if (!(await files.remove(req.params.id))) throw new HttpError(404, 'Файл не найден');
  res.status(204).end();
}));

router.get('/pipelines', wrap(async (req, res) => {
  res.json({ pipelines: await tariffs.listPipelines() });
}));

router.get('/tariffs', wrap(async (req, res) => {
  res.json({ tariffs: await tariffs.list() });
}));

router.post('/tariffs', wrap(async (req, res) => {
  res.status(201).json({ tariff: await tariffs.create(tariffs.parse(req.body)) });
}));

router.put('/tariffs/:id', wrap(async (req, res) => {
  const tariff = await tariffs.update(req.params.id, tariffs.parse(req.body));
  if (!tariff) throw new HttpError(404, 'Тариф не найден');
  res.json({ tariff });
}));

// Выполненные анализы сохраняют название и цену тарифа
router.delete('/tariffs/:id', wrap(async (req, res) => {
  if (!(await tariffs.remove(req.params.id))) throw new HttpError(404, 'Тариф не найден');
  res.status(204).end();
}));

export default router;
