import amqp from 'amqplib';
import { config } from '../config.js';

let channel;

const retryQueue = () => `${config.queue}.retry`;

export async function connect() {
  const conn = await amqp.connect(config.amqpUrl);
  // При потере соединения процесс завершается, контейнер перезапускается
  conn.on('close', () => {
    console.error('amqp connection closed');
    process.exit(1);
  });
  conn.on('error', (err) => console.error('amqp error:', err.message));

  channel = await conn.createConfirmChannel();
  await channel.assertQueue(config.queue, { durable: true });
  // Очередь отложенных повторов: по истечении TTL сообщение возвращается в основную
  await channel.assertQueue(retryQueue(), {
    durable: true,
    deadLetterExchange: '',
    deadLetterRoutingKey: config.queue,
  });
  await channel.prefetch(1);
  return channel;
}

export async function publishDelayed(payload, headers, delayMs) {
  channel.sendToQueue(retryQueue(), Buffer.from(JSON.stringify(payload)), {
    persistent: true,
    contentType: 'application/json',
    expiration: String(delayMs),
    headers,
  });
  await channel.waitForConfirms();
}

export function consume(handler) {
  return channel.consume(config.queue, async (msg) => {
    if (!msg) return;
    try {
      await handler(JSON.parse(msg.content.toString()), msg.properties.headers || {});
    } catch (err) {
      console.error('handler failed:', err);
    }
    channel.ack(msg);
  });
}
