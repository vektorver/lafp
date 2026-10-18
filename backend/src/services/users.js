import { pgrst, PostgrestError } from '../lib/postgrest.js';
import { HttpError } from '../lib/http-error.js';

const PUBLIC_FIELDS = 'id,name,email,role,created_at';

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

export function list() {
  return pgrst(`/users?select=${PUBLIC_FIELDS}&order=created_at.desc`);
}

export async function create({ name, email, passwordHash, role }) {
  try {
    const rows = await pgrst(`/users?select=${PUBLIC_FIELDS}`, {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: { name, email, password_hash: passwordHash, ...(role && { role }) },
    });
    return rows[0];
  } catch (err) {
    if (err instanceof PostgrestError && err.code === '23505') {
      throw new HttpError(409, 'Пользователь с таким email уже существует');
    }
    throw err;
  }
}

export async function setRole(id, role) {
  await pgrst(`/users?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: { role },
  });
}

export async function remove(id) {
  const rows = await pgrst(`/users?id=eq.${encodeURIComponent(id)}&select=id`, {
    method: 'DELETE',
    headers: { Prefer: 'return=representation' },
  });
  return rows.length > 0;
}

export function toPublic({ password_hash, ...user }) {
  return user;
}
