import jwt from 'jsonwebtoken';
import { config } from '../config.js';

const TOKEN_TTL = 60 * 60;
let cached = { token: null, exp: 0 };

// Токен сервисной роли для PostgREST
function serviceToken() {
  const now = Math.floor(Date.now() / 1000);
  if (cached.token && cached.exp - now > 60) return cached.token;

  const exp = now + TOKEN_TTL;
  cached = {
    token: jwt.sign({ role: 'api_service', exp }, config.postgrestJwtSecret),
    exp,
  };
  return cached.token;
}

export class PostgrestError extends Error {
  constructor(status, body) {
    super(body?.message || `PostgREST ${status}`);
    this.status = status;
    this.code = body?.code;
  }
}

export async function pgrst(path, { method = 'GET', body, headers = {} } = {}) {
  const res = await fetch(`${config.postgrestUrl}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${serviceToken()}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) throw new PostgrestError(res.status, data);
  return data;
}
