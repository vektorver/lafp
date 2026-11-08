import { config } from './config.js';

const CACHE_TTL = 60 * 60 * 1000;
let cached = { price: null, at: 0 };

// Цены модели из каталога Cloud.ru, рублей за 1 млн токенов
async function fetchPrice() {
  const res = await fetch(`${config.llm.baseURL}/models`, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`models ${res.status}`);
  const { data } = await res.json();
  const meta = data.find((m) => m.id === config.llm.model)?.metadata;
  if (typeof meta?.prompt_tokens_cost !== 'number' || typeof meta?.generated_tokens_cost !== 'number') {
    throw new Error(`no price for ${config.llm.model}`);
  }
  return { input: meta.prompt_tokens_cost, output: meta.generated_tokens_cost };
}

async function getPrice() {
  if (cached.price && Date.now() - cached.at < CACHE_TTL) return cached.price;
  try {
    cached = { price: await fetchPrice(), at: Date.now() };
  } catch (err) {
    console.error('price lookup failed:', err.message);
  }
  return cached.price;
}

export async function usageCost(usage) {
  const input = usage?.prompt_tokens ?? 0;
  const output = usage?.completion_tokens ?? 0;
  const price = await getPrice();

  return {
    input_tokens: input,
    cached_tokens: usage?.prompt_tokens_details?.cached_tokens ?? 0,
    output_tokens: output,
    cost_rub: price ? (input * price.input + output * price.output) / 1e6 : null,
  };
}
