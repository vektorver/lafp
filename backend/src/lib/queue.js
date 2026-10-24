import amqp from 'amqplib';
import { config } from '../config.js';

let channelPromise = null;

// Ленивое подключение; при обрыве переподключается при следующей публикации
function getChannel() {
  if (!channelPromise) {
    channelPromise = (async () => {
      const conn = await amqp.connect(config.amqpUrl);
      const reset = () => {
        channelPromise = null;
      };
      conn.on('close', reset);
      conn.on('error', (err) => console.error('amqp error:', err.message));
      const channel = await conn.createConfirmChannel();
      await channel.assertQueue(config.analysisQueue, { durable: true });
      return channel;
    })().catch((err) => {
      channelPromise = null;
      throw err;
    });
  }
  return channelPromise;
}

export async function publishAnalysis(analysisId) {
  const channel = await getChannel();
  channel.sendToQueue(config.analysisQueue, Buffer.from(JSON.stringify({ analysisId })), {
    persistent: true,
    contentType: 'application/json',
  });
  await channel.waitForConfirms();
}
