import express from 'express';
import { config } from './config.js';
import routes from './routes/index.js';
import { errorHandler, notFound } from './middleware/error.js';
import { storage } from './lib/storage.js';
import { seedAdmin } from './lib/seed-admin.js';
import { retry } from './lib/retry.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));

app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`backend listening on :${config.port}`);
});

retry(() => storage.init(), 'storage')
  .then(() => console.log('storage ready'))
  .catch((err) => console.error('storage init failed:', err.message));

seedAdmin().catch((err) => console.error('admin seed failed:', err.message));
