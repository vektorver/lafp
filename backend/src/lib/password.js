import bcrypt from 'bcryptjs';
import { HttpError } from './http-error.js';

const BCRYPT_ROUNDS = 12;

export function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8) {
    throw new HttpError(400, 'Пароль должен содержать минимум 8 символов');
  }
  if (Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'Пароль слишком длинный');
  }
}

export const hashPassword = (password) => bcrypt.hash(password, BCRYPT_ROUNDS);
export const checkPassword = (password, hash) => bcrypt.compare(password, hash);
// Фиктивный хэш: одинаковое время ответа для несуществующих email
export const DUMMY_HASH = bcrypt.hashSync('dummy-password', BCRYPT_ROUNDS);
