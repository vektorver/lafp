import path from 'node:path';
import { Router } from 'express';
import * as chats from '../services/chats.js';
import * as files from '../services/files.js';
import * as analyses from '../services/analyses.js';
import * as tariffs from '../services/tariffs.js';
import { storage } from '../lib/storage.js';
import { fileExt, uploadSingle, uploadErrorMessage, verifyFile } from '../lib/upload.js';
import { HttpError } from '../lib/http-error.js';
import { wrap } from '../lib/wrap.js';
import { isUuid, uuidParam } from '../lib/params.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.param('id', uuidParam('Чат не найден'));
router.param('analysisId', uuidParam('Анализ не найден'));

function receiveFile(req, res) {
  return new Promise((resolve, reject) => {
    uploadSingle(req, res, (err) => {
      if (!err) return resolve(req.file);
      const message = uploadErrorMessage(err);
      reject(message ? new HttpError(400, message) : err);
    });
  });
}

router.get('/', wrap(async (req, res) => {
  res.json({ chats: await chats.listByUser(req.userId) });
}));

// Новый чат из загруженного файла
router.post('/', wrap(async (req, res) => {
  const file = await receiveFile(req, res);
  if (!file) throw new HttpError(400, 'Файл не выбран');

  const { tariffId } = req.body;
  if (!tariffId) throw new HttpError(400, 'Выберите тариф');
  const tariff = isUuid(tariffId) ? await tariffs.find(tariffId) : null;
  if (!tariff) throw new HttpError(400, 'Тариф недоступен, выберите другой');

  const mimeType = verifyFile(file);
  const name = file.originalname.slice(0, 255);
  const key = storage.newKey(fileExt(name));

  await storage.put(key, file.buffer, mimeType);

  let chat;
  let analysis;
  try {
    chat = await chats.create({
      userId: req.userId,
      title: path.parse(name).name.slice(0, 255) || name,
    });
    const record = await files.create({
      chat_id: chat.id,
      user_id: req.userId,
      original_name: name,
      mime_type: mimeType,
      size: file.size,
      storage_key: key,
    });
    analysis = await analyses.create({ chatId: chat.id, fileId: record.id, tariff });
  } catch (err) {
    await storage.removeMany([key]);
    if (chat) await chats.removeById(chat.id).catch(() => {});
    throw err;
  }

  await analyses.enqueue(analysis.id);

  res.status(201).json({ chat: await chats.findForUser(chat.id, req.userId) });
}));

router.get('/:id', wrap(async (req, res) => {
  const chat = await chats.findForUser(req.params.id, req.userId);
  if (!chat) throw new HttpError(404, 'Чат не найден');
  res.json({ chat });
}));

// Повторный запуск неудавшегося анализа
router.post('/:id/analyses/:analysisId/retry', wrap(async (req, res) => {
  const chat = await chats.findForUser(req.params.id, req.userId);
  const analysis = chat?.analyses.find((a) => a.id === req.params.analysisId);
  if (!analysis) throw new HttpError(404, 'Анализ не найден');
  if (analysis.status !== 'failed') throw new HttpError(409, 'Анализ уже выполняется');

  await analyses.restart(analysis.id);
  res.json({ chat: await chats.findForUser(chat.id, req.userId) });
}));

router.delete('/:id', wrap(async (req, res) => {
  const removed = await chats.removeForUser(req.params.id, req.userId);
  if (!removed) throw new HttpError(404, 'Чат не найден');
  res.status(204).end();
}));

export default router;
