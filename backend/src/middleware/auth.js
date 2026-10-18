import { verifyUserToken } from '../lib/token.js';
import { HttpError } from '../lib/http-error.js';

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
