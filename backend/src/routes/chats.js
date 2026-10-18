import path from 'node:path';
import { Router } from 'express';
import * as chats from '../services/chats.js';
import * as files from '../services/files.js';
import { storage } from '../lib/storage.js';
import { fileExt, uploadSingle, uploadErrorMessage, verifyFile } from '../lib/upload.js';
import { HttpError } from '../lib/http-error.js';
import { wrap } from '../lib/wrap.js';
import { uuidParam } from '../lib/params.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.param('id', uuidParam('Чат не найден'));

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

  const mimeType = verifyFile(file);
  const name = file.originalname.slice(0, 255);
  const key = storage.newKey(fileExt(name));

  await storage.put(key, file.buffer, mimeType);

  let chat;
  try {
    chat = await chats.create({
      userId: req.userId,
      title: path.parse(name).name.slice(0, 255) || name,
    });
    await files.create({
      chat_id: chat.id,
      user_id: req.userId,
      original_name: name,
      mime_type: mimeType,
      size: file.size,
      storage_key: key,
    });
  } catch (err) {
    await storage.removeMany([key]);
    if (chat) await chats.removeById(chat.id).catch(() => {});
    throw err;
  }

  res.status(201).json({ chat: await chats.findForUser(chat.id, req.userId) });
}));

router.get('/:id', wrap(async (req, res) => {
  const chat = await chats.findForUser(req.params.id, req.userId);
  if (!chat) throw new HttpError(404, 'Чат не найден');
  res.json({ chat });
}));

router.delete('/:id', wrap(async (req, res) => {
  const removed = await chats.removeForUser(req.params.id, req.userId);
  if (!removed) throw new HttpError(404, 'Чат не найден');
  res.status(204).end();
}));

export default router;
