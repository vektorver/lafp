import { QdrantClient } from '@qdrant/js-client-rest';
import { config } from './config.js';

const client = new QdrantClient({ url: config.qdrantUrl, checkCompatibility: false });
const collection = config.collection;

// Создаёт коллекцию, если её ещё нет
export async function init() {
  const { exists } = await client.collectionExists(collection);
  if (exists) return;
  await client.createCollection(collection, {
    vectors: { size: config.vectorSize, distance: config.distance },
  });
}

export async function upsert(points) {
  await client.upsert(collection, { wait: true, points });
}

export async function search({ vector, limit = 5, filter, scoreThreshold }) {
  const res = await client.query(collection, {
    query: vector,
    limit,
    filter,
    score_threshold: scoreThreshold,
    with_payload: true,
  });
  return res.points.map(({ id, score, payload }) => ({ id, score, payload }));
}

export async function remove({ ids, filter }) {
  await client.delete(collection, { wait: true, ...(ids ? { points: ids } : { filter }) });
}

export async function info() {
  const { points_count, status } = await client.getCollection(collection);
  return { collection, status, points: points_count };
}
