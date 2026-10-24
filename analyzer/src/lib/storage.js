import { Client } from 'minio';
import { config } from '../config.js';

const client = new Client({
  endPoint: config.s3.host,
  port: config.s3.port,
  useSSL: config.s3.useSSL,
  accessKey: config.s3.accessKey,
  secretKey: config.s3.secretKey,
});

export async function getObject(key) {
  const stream = await client.getObject(config.s3.bucket, key);
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks);
}
