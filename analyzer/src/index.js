import { connect, consume } from './lib/queue.js';
import { retry } from './lib/retry.js';
import { handle } from './worker.js';

await retry(connect, 'queue');
await consume(handle);
console.log('analyzer ready');
