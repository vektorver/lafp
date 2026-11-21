import { Router } from 'express';
import * as tariffs from '../services/tariffs.js';
import { wrap } from '../lib/wrap.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', wrap(async (req, res) => {
  const list = await tariffs.list();
  res.json({
    tariffs: list.map(({ id, title, description, price_rub }) => ({ id, title, description, price_rub })),
  });
}));

export default router;
