import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import * as users from '../services/users.js';
import { signUserToken } from '../lib/token.js';
import { HttpError } from '../lib/http-error.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_ROUNDS = 12;
// Фиктивный хэш: одинаковое время ответа для несуществующих email
const DUMMY_HASH = bcrypt.hashSync('dummy-password', BCRYPT_ROUNDS);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Слишком много попыток, попробуйте позже' },
});

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function validateCredentials(email, password) {
  if (!EMAIL_RE.test(email) || email.length > 254) {
    throw new HttpError(400, 'Некорректный email');
  }
  if (typeof password !== 'string' || password.length < 8) {
    throw new HttpError(400, 'Пароль должен содержать минимум 8 символов');
  }
  if (Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'Пароль слишком длинный');
  }
}

function authResponse(user) {
  return { token: signUserToken(user), user: users.toPublic(user) };
}

router.post('/register', limiter, wrap(async (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const email = normalizeEmail(req.body.email);
  const { password } = req.body;

  if (!name || name.length > 100) throw new HttpError(400, 'Укажите имя');
  validateCredentials(email, password);

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await users.create({ name, email, passwordHash });

  res.status(201).json(authResponse(user));
}));

router.post('/login', limiter, wrap(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const { password } = req.body;

  if (!email || typeof password !== 'string' || !password) {
    throw new HttpError(400, 'Введите email и пароль');
  }

  const user = await users.findByEmail(email);
  const ok = await bcrypt.compare(password, user?.password_hash || DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, 'Неверный email или пароль');

  res.json(authResponse(user));
}));

router.get('/me', requireAuth, wrap(async (req, res) => {
  const user = await users.findById(req.userId);
  if (!user) throw new HttpError(401, 'Пользователь не найден');
  res.json({ user });
}));

export default router;
