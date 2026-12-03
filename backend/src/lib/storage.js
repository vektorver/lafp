import { randomUUID } from 'node:crypto';
import { Client } from 'minio';
import { config } from '../config.js';

const client = new Client({
  endPoint: config.s3.host,
  port: config.s3.port,
  useSSL: config.s3.useSSL,
  accessKey: config.s3.accessKey,
  secretKey: config.s3.secretKey,
});

const bucket = config.s3.bucket;

// Объектное хранилище MinIO (S3-совместимое)
export const storage = {
  async init() {
    if (!(await client.bucketExists(bucket))) await client.makeBucket(bucket);
  },

  newKey(ext = '') {
    return `${randomUUID()}${ext}`;
  },

  async put(key, buffer, contentType) {
    await client.putObject(bucket, key, buffer, buffer.length, { 'Content-Type': contentType });
  },

  async get(key) {
    const [stat, stream] = await Promise.all([
      client.statObject(bucket, key),
      client.getObject(bucket, key),
    ]);
    return { stream, size: stat.size, contentType: stat.metaData['content-type'] };
  },

  async remove(key) {
    await client.removeObject(bucket, key);
  },

  async removeMany(keys) {
    if (!keys.length) return;
    try {
      await client.removeObjects(bucket, keys);
    } catch (err) {
      console.error('storage remove failed:', err.message);
    }
  },
};
