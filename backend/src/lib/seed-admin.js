import { hashPassword } from './password.js';
import { config } from '../config.js';
import * as users from '../services/users.js';
import { retry } from './retry.js';

// Создаёт администратора из окружения или выдаёт права существующему пользователю
export async function seedAdmin() {
  const { email, password, name } = config.admin;
  if (!email) return;

  await retry(async () => {
    const existing = await users.findByEmail(email);
    if (existing) {
      if (existing.role !== 'admin') await users.setRole(existing.id, 'admin');
    } else if (password) {
      const passwordHash = await hashPassword(password);
      await users.create({ name, email, passwordHash, role: 'admin' });
    } else {
      console.warn('ADMIN_PASSWORD not set, admin not created');
      return;
    }
    console.log(`admin ready: ${email}`);
  }, 'admin seed');
}
