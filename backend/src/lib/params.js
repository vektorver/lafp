import { HttpError } from './http-error.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value) {
  return typeof value === 'string' && UUID_RE.test(value);
}

// Обработчик router.param: невалидный UUID -> 404
export function uuidParam(message) {
  return (req, res, next, id) => next(UUID_RE.test(id) ? undefined : new HttpError(404, message));
}
