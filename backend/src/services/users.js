import { pgrst, PostgrestError } from '../lib/postgrest.js';
import { HttpError } from '../lib/http-error.js';

const FIELDS = 'id,name,email,role,avatar_key,created_at';

const byId = (id) => `/users?id=eq.${encodeURIComponent(id)}`;

export async function findByEmail(email) {
  const rows = await pgrst(
    `/users?email=eq.${encodeURIComponent(email)}&select=${FIELDS},password_hash&limit=1`,
  );
  return rows[0] || null;
}

export async function findById(id) {
  const rows = await pgrst(`${byId(id)}&select=${FIELDS}&limit=1`);
  return rows[0] || null;
}

export async function passwordHash(id) {
  const rows = await pgrst(`${byId(id)}&select=password_hash&limit=1`);
  return rows[0]?.password_hash || null;
}

export async function list() {
  const rows = await pgrst(`/users?select=${FIELDS}&order=created_at.desc`);
  return rows.map(toPublic);
}

export async function create({ name, email, passwordHash, role }) {
  try {
    const rows = await pgrst(`/users?select=${FIELDS}`, {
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

export async function update(id, fields) {
  const rows = await pgrst(`${byId(id)}&select=${FIELDS}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: fields,
  });
  return rows[0] || null;
}

export async function setRole(id, role) {
  await update(id, { role });
}

// Возвращает удалённую запись или null
export async function remove(id) {
  const rows = await pgrst(`${byId(id)}&select=id,avatar_key`, {
    method: 'DELETE',
    headers: { Prefer: 'return=representation' },
  });
  return rows[0] || null;
}

export function avatarUrl(key) {
  return key ? `/api/${key}` : null;
}

export function toPublic({ password_hash, avatar_key, ...user }) {
  return { ...user, avatar_url: avatarUrl(avatar_key) };
}
