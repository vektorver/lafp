import { Router } from 'express';
import auth from './auth.js';

const router = Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.use('/auth', auth);

export default router;
