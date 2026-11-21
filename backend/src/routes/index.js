import { Router } from 'express';
import auth from './auth.js';
import chats from './chats.js';
import admin from './admin.js';
import tariffs from './tariffs.js';

const router = Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.use('/auth', auth);
router.use('/chats', chats);
router.use('/tariffs', tariffs);
router.use('/admin', admin);

export default router;
