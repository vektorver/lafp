import { pgrst, PostgrestError } from '../lib/postgrest.js';
import { HttpError } from '../lib/http-error.js';

const PUBLIC_FIELDS = 'id,name,email,created_at';

export async function findByEmail(email) {
  const rows = await pgrst(
    `/users?email=eq.${encodeURIComponent(email)}&select=${PUBLIC_FIELDS},password_hash&limit=1`,
  );
  return rows[0] || null;
}

export async function findById(id) {
  const rows = await pgrst(
    `/users?id=eq.${encodeURIComponent(id)}&select=${PUBLIC_FIELDS}&limit=1`,
  );
  return rows[0] || null;
}

export async function create({ name, email, passwordHash }) {
  try {
    const rows = await pgrst(`/users?select=${PUBLIC_FIELDS}`, {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: { name, email, password_hash: passwordHash },
    });
    return rows[0];
  } catch (err) {
    if (err instanceof PostgrestError && err.code === '23505') {
      throw new HttpError(409, 'Пользователь с таким email уже существует');
    }
    throw err;
  }
}

export function toPublic({ password_hash, ...user }) {
  return user;
}
