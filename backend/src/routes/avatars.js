import { Router } from 'express';
import { storage } from '../lib/storage.js';
import { wrap } from '../lib/wrap.js';

const router = Router();

const NAME_RE = /^[0-9a-f-]{36}\.(png|jpg|webp)$/;

// Без авторизации: <img> не передаёт токен, имя файла случайное и меняется при каждой загрузке
router.get('/:name', wrap(async (req, res) => {
  if (!NAME_RE.test(req.params.name)) return res.status(404).json({ error: 'Не найдено' });

  let object;
  try {
    object = await storage.get(`avatars/${req.params.name}`);
  } catch (err) {
    if (err.code === 'NotFound' || err.code === 'NoSuchKey') {
      return res.status(404).json({ error: 'Не найдено' });
    }
    throw err;
  }

  res.set({
    'Content-Type': object.contentType,
    'Content-Length': object.size,
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  });
  object.stream.on('error', (err) => res.destroy(err)).pipe(res);
}));

export default router;
