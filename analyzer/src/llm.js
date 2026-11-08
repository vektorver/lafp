import OpenAI from 'openai';
import { config } from './config.js';
import { INSTRUCTIONS, RESULT_SCHEMA } from './prompt.js';
import { parseResult } from './result.js';

// Cloud.ru Foundation Models: OpenAI-совместимый /chat/completions
const client = config.llm.apiKey
  ? new OpenAI({
      apiKey: config.llm.apiKey,
      baseURL: config.llm.baseURL,
      timeout: config.llm.timeoutMs,
      maxRetries: 0,
    })
  : null;

export class NotConfiguredError extends Error {}

export async function analyzeContract({ text, truncated }, fileName) {
  if (!client) throw new NotConfiguredError('LLM_API_KEY is not set');

  const note = truncated ? '\n\n[Документ обрезан из-за большого объёма]' : '';
  const completion = await client.chat.completions.create({
    model: config.llm.model,
    temperature: 0.2,
    max_tokens: config.llm.maxTokens,
    messages: [
      { role: 'system', content: INSTRUCTIONS },
      { role: 'user', content: `Документ «${fileName}»:\n<document>\n${text}\n</document>${note}` },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: { name: 'contract_analysis', schema: RESULT_SCHEMA, strict: true },
    },
  });

  return {
    result: parseResult(completion.choices[0]?.message?.content),
    model: completion.model || config.llm.model,
    usage: completion.usage,
  };
}
