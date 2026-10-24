import { Router } from 'express';
import * as users from '../services/users.js';
import * as files from '../services/files.js';
import * as usage from '../services/usage.js';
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
  if (!(await users.remove(req.params.id))) throw new HttpError(404, 'Пользователь не найден');
  await storage.removeMany(keys);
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

export default router;
