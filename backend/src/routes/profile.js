import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as users from '../services/users.js';
import { storage } from '../lib/storage.js';
import { imageType, uploadAvatar } from '../lib/upload.js';
import { checkPassword, hashPassword, validatePassword } from '../lib/password.js';
import { HttpError } from '../lib/http-error.js';
import { wrap } from '../lib/wrap.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Слишком много попыток, попробуйте позже' },
});

async function save(userId, fields) {
  const user = await users.update(userId, fields);
  if (!user) throw new HttpError(401, 'Пользователь не найден');
  return user;
}

function receiveAvatar(req, res) {
  return new Promise((resolve, reject) => {
    uploadAvatar(req, res, (err) => {
      if (!err) return resolve(req.file);
      if (err.code === 'LIMIT_FILE_SIZE') return reject(new HttpError(400, 'Изображение больше 2 МБ'));
      if (err.code?.startsWith('LIMIT_')) return reject(new HttpError(400, 'Можно загрузить только одно изображение'));
      reject(err);
    });
  });
}

router.patch('/', wrap(async (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  if (!name || name.length > 100) throw new HttpError(400, 'Имя должно содержать от 1 до 100 символов');
  res.json({ user: users.toPublic(await save(req.userId, { name })) });
}));

router.post('/password', passwordLimiter, wrap(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (typeof currentPassword !== 'string' || !currentPassword) {
    throw new HttpError(400, 'Введите текущий пароль');
  }
  validatePassword(newPassword);

  const hash = await users.passwordHash(req.userId);
  if (!hash) throw new HttpError(401, 'Пользователь не найден');
  if (!(await checkPassword(currentPassword, hash))) throw new HttpError(400, 'Текущий пароль указан неверно');
  if (currentPassword === newPassword) throw new HttpError(400, 'Новый пароль совпадает с текущим');

  await save(req.userId, { password_hash: await hashPassword(newPassword) });
  res.status(204).end();
}));

router.put('/avatar', wrap(async (req, res) => {
  const file = await receiveAvatar(req, res);
  if (!file) throw new HttpError(400, 'Изображение не выбрано');
  const type = imageType(file.buffer);
  if (!type) throw new HttpError(400, 'Поддерживаются изображения PNG, JPEG и WebP');

  const previous = (await users.findById(req.userId))?.avatar_key;
  const key = `avatars/${storage.newKey(type.ext)}`;
  await storage.put(key, file.buffer, type.mime);

  let user;
  try {
    user = await save(req.userId, { avatar_key: key });
  } catch (err) {
    await storage.removeMany([key]);
    throw err;
  }
  if (previous) await storage.removeMany([previous]);
  res.json({ user: users.toPublic(user) });
}));

router.delete('/avatar', wrap(async (req, res) => {
  const previous = (await users.findById(req.userId))?.avatar_key;
  const user = await save(req.userId, { avatar_key: null });
  if (previous) await storage.removeMany([previous]);
  res.json({ user: users.toPublic(user) });
}));

export default router;
