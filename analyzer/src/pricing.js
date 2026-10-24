// Цены OpenAI, USD за 1 млн токенов (стандартный тариф, контекст до 272K)
const PRICES = {
  'gpt-5.4-nano': { input: 0.2, cached: 0.02, output: 1.25 },
  'gpt-5.4-mini': { input: 0.75, cached: 0.075, output: 4.5 },
  'gpt-5.4': { input: 2.5, cached: 0.25, output: 15 },
  'gpt-5.5': { input: 5, cached: 0.5, output: 30 },
};

// Переопределение цен для текущей модели из окружения
function envPrice() {
  const { OPENAI_PRICE_INPUT: input, OPENAI_PRICE_CACHED: cached, OPENAI_PRICE_OUTPUT: output } = process.env;
  if (!input || !output) return null;
  return { input: Number(input), cached: Number(cached || input), output: Number(output) };
}

// Ответ содержит снимок модели с датой: gpt-5.4-mini-2026-03-17
function priceFor(model) {
  const key = Object.keys(PRICES)
    .filter((name) => model === name || model.startsWith(`${name}-`))
    .sort((a, b) => b.length - a.length)[0];
  return key ? PRICES[key] : null;
}

export function usageCost(model, usage) {
  const input = usage?.input_tokens ?? 0;
  const cached = usage?.input_tokens_details?.cached_tokens ?? 0;
  const output = usage?.output_tokens ?? 0;
  const price = envPrice() || priceFor(model);

  const cost = price
    ? ((input - cached) * price.input + cached * price.cached + output * price.output) / 1e6
    : null;

  return { input_tokens: input, cached_tokens: cached, output_tokens: output, cost_usd: cost };
}
