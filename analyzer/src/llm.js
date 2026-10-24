import OpenAI from 'openai';
import { config } from './config.js';
import { INSTRUCTIONS, RESULT_SCHEMA } from './prompt.js';

const client = config.openai.apiKey
  ? new OpenAI({
      apiKey: config.openai.apiKey,
      baseURL: config.openai.baseURL,
      timeout: config.openai.timeoutMs,
      maxRetries: 0,
    })
  : null;

export class NotConfiguredError extends Error {}

function documentInput({ text, truncated, pdf }, fileName) {
  if (pdf) {
    return [
      { type: 'input_text', text: 'Проанализируй приложенный документ.' },
      {
        type: 'input_file',
        filename: fileName,
        file_data: `data:application/pdf;base64,${pdf.toString('base64')}`,
      },
    ];
  }
  const note = truncated ? '\n\n[Документ обрезан из-за большого объёма]' : '';
  return [
    {
      type: 'input_text',
      text: `Документ «${fileName}»:\n<document>\n${text}\n</document>${note}`,
    },
  ];
}

export async function analyzeContract(content, fileName) {
  if (!client) throw new NotConfiguredError('OPENAI_API_KEY is not set');

  const response = await client.responses.create({
    model: config.openai.model,
    instructions: INSTRUCTIONS,
    input: [{ role: 'user', content: documentInput(content, fileName) }],
    text: {
      format: { type: 'json_schema', name: 'contract_analysis', schema: RESULT_SCHEMA, strict: true },
    },
  });

  return { result: JSON.parse(response.output_text), model: response.model, usage: response.usage };
}
