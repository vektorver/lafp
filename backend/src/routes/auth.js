import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as users from '../services/users.js';
import { signUserToken } from '../lib/token.js';
import { DUMMY_HASH, checkPassword, hashPassword, validatePassword } from '../lib/password.js';
import { HttpError } from '../lib/http-error.js';
import { wrap } from '../lib/wrap.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Слишком много попыток, попробуйте позже' },
});

function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function validateCredentials(email, password) {
  if (!EMAIL_RE.test(email) || email.length > 254) {
    throw new HttpError(400, 'Некорректный email');
  }
  validatePassword(password);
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

  const passwordHash = await hashPassword(password);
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
  const ok = await checkPassword(password, user?.password_hash || DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, 'Неверный email или пароль');

  res.json(authResponse(user));
}));

router.get('/me', requireAuth, wrap(async (req, res) => {
  const user = await users.findById(req.userId);
  if (!user) throw new HttpError(401, 'Пользователь не найден');
  res.json({ user: users.toPublic(user) });
}));

export default router;
