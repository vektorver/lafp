import express from 'express';
import { config } from './config.js';
import * as store from './store.js';

const app = express();
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

function badRequest(message) {
  return Object.assign(new Error(message), { status: 400 });
}

function checkVector(vector) {
  if (!Array.isArray(vector) || vector.length !== config.vectorSize || !vector.every(Number.isFinite)) {
    throw badRequest(`vector: ожидается массив из ${config.vectorSize} чисел`);
  }
}

app.disable('x-powered-by');
app.use(express.json({ limit: '20mb' }));

app.get('/health', wrap(async (req, res) => {
  res.json({ ok: true, ...(await store.info()) });
}));

// Body: { points: [{ id: uuid | число, vector: number[], payload?: {} }] }
app.put('/points', wrap(async (req, res) => {
  const { points } = req.body ?? {};
  if (!Array.isArray(points) || !points.length) throw badRequest('points: ожидается непустой массив');
  points.forEach((p) => checkVector(p.vector));
  await store.upsert(points.map(({ id, vector, payload }) => ({ id, vector, payload: payload ?? {} })));
  res.json({ upserted: points.length });
}));

// Body: { vector: number[], limit?: number, filter?: qdrant filter, scoreThreshold?: number }
app.post('/search', wrap(async (req, res) => {
  const { vector, limit, filter, scoreThreshold } = req.body ?? {};
  checkVector(vector);
  if (limit !== undefined && !(Number.isInteger(limit) && limit > 0 && limit <= 100)) {
    throw badRequest('limit: целое от 1 до 100');
  }
  res.json({ results: await store.search({ vector, limit, filter, scoreThreshold }) });
}));

// Body: { ids: [] } или { filter: qdrant filter }
app.post('/points/delete', wrap(async (req, res) => {
  const { ids, filter } = req.body ?? {};
  if (!(Array.isArray(ids) && ids.length) && !filter) throw badRequest('нужны ids или filter');
  await store.remove({ ids, filter });
  res.json({ ok: true });
}));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Некорректный JSON' });
  if (err.status === 400) return res.status(400).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Ошибка хранилища' });
});

async function start() {
  for (let i = 1; ; i++) {
    try {
      await store.init();
      break;
    } catch (err) {
      if (i >= 30) throw err;
      console.warn(`qdrant not ready (${i}/30): ${err.message}`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  app.listen(config.port, () => console.log(`rag listening on :${config.port}`));
}

start().catch((err) => {
  console.error('rag init failed:', err.message);
  process.exit(1);
});
