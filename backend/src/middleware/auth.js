import { verifyUserToken } from '../lib/token.js';
import { HttpError } from '../lib/http-error.js';
import * as users from '../services/users.js';

export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new HttpError(401, 'Требуется авторизация'));
  }
  try {
    req.userId = verifyUserToken(token).sub;
    next();
  } catch {
    next(new HttpError(401, 'Сессия истекла'));
  }
}

// Роль читается из БД, чтобы снятие прав действовало сразу
export function requireAdmin(req, res, next) {
  users
    .findById(req.userId)
    .then((user) => {
      if (!user) return next(new HttpError(401, 'Пользователь не найден'));
      if (user.role !== 'admin') return next(new HttpError(403, 'Недостаточно прав'));
      next();
    })
    .catch(next);
}
