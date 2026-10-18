import path from 'node:path';
import multer from 'multer';
import { HttpError } from './http-error.js';

export const MAX_FILE_SIZE = 25 * 1024 * 1024;

// Расширение -> MIME и сигнатура начала файла
const ALLOWED = {
  '.pdf': { mime: 'application/pdf', magic: Buffer.from('%PDF-') },
  '.docx': {
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    magic: Buffer.from([0x50, 0x4b, 0x03, 0x04]),
  },
};

const UNSUPPORTED = 'Поддерживаются только файлы PDF и DOCX';

export function fileExt(name) {
  return path.extname(name).toLowerCase();
}

export const uploadSingle = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  defParamCharset: 'utf8',
  fileFilter: (req, file, cb) => {
    const allowed = Boolean(ALLOWED[fileExt(file.originalname)]);
    cb(allowed ? null : new HttpError(400, UNSUPPORTED), allowed);
  },
}).single('file');

// Проверка содержимого по сигнатуре, возвращает MIME
export function verifyFile(file) {
  const type = ALLOWED[fileExt(file.originalname)];
  if (!file.buffer.subarray(0, type.magic.length).equals(type.magic)) {
    throw new HttpError(400, UNSUPPORTED);
  }
  return type.mime;
}

export function uploadErrorMessage(err) {
  if (err.code === 'LIMIT_FILE_SIZE') return 'Файл больше 25 МБ';
  if (err.code === 'LIMIT_UNEXPECTED_FILE' || err.code === 'LIMIT_FILE_COUNT') {
    return 'Можно загрузить только один файл';
  }
  return null;
}
