const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Повтор операции, пока зависимый сервис поднимается
export async function retry(fn, label, { attempts = 30, delayMs = 2000 } = {}) {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i >= attempts) throw err;
      console.warn(`${label} not ready (${i}/${attempts}): ${err.message}`);
      await sleep(delayMs);
    }
  }
}
