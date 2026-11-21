import { getObject } from './lib/storage.js';
import { extractContent } from './extract.js';
import { analyzeContract } from './llm.js';

export class UnknownPipelineError extends Error {}

// Текст документа -> разбор одной моделью
async function base(file) {
  const content = await extractContent(await getObject(file.storage_key), file.mime_type);
  return analyzeContract(content, file.original_name);
}

// Ключи совпадают с api.pipelines.code
const PIPELINES = { base };

export function runPipeline(code, file) {
  const run = PIPELINES[code];
  if (!run) throw new UnknownPipelineError(`unknown pipeline: ${code}`);
  return run(file);
}
