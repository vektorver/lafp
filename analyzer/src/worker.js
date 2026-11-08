import OpenAI from 'openai';
import { config } from './config.js';
import * as analyses from './analyses.js';
import { getObject } from './lib/storage.js';
import { publishDelayed } from './lib/queue.js';
import { extractContent, ScannedDocumentError, UnreadableDocumentError } from './extract.js';
import { analyzeContract, NotConfiguredError } from './llm.js';
import { usageCost } from './pricing.js';

// Сообщение для пользователя и признак временной ошибки
function classify(err) {
  if (err instanceof NotConfiguredError) {
    return { message: 'Анализ временно недоступен: не настроен доступ к модели', transient: false };
  }
  if (err instanceof ScannedDocumentError) {
    return { message: 'В PDF нет текста (похоже на скан). Загрузите документ с текстовым слоем', transient: false };
  }
  if (err instanceof UnreadableDocumentError) {
    return { message: 'Не удалось прочитать текст документа', transient: false };
  }
  if (err instanceof OpenAI.APIConnectionError) {
    return { message: 'Сервис анализа недоступен, попробуйте позже', transient: true };
  }
  if (err instanceof OpenAI.APIError) {
    if (err.status === 402) {
      return { message: 'Анализ временно недоступен: исчерпан лимит запросов', transient: false };
    }
    if (err.status === 401 || err.status === 403) {
      return { message: 'Анализ временно недоступен: нет доступа к модели', transient: false };
    }
    if (err.status === 429 || err.status >= 500) {
      return { message: 'Сервис анализа перегружен, попробуйте позже', transient: true };
    }
    return { message: 'Не удалось выполнить анализ документа', transient: false };
  }
  if (err instanceof SyntaxError) {
    return { message: 'Не удалось разобрать ответ модели', transient: true };
  }
  return { message: 'Не удалось выполнить анализ, попробуйте позже', transient: true };
}

export async function handle({ analysisId }, headers) {
  const attempt = Number(headers['x-attempt']) || 1;
  const analysis = await analyses.find(analysisId);
  if (!analysis || analysis.status === 'done') return;

  await analyses.update(analysisId, { status: 'processing', attempts: attempt, error: null });

  try {
    const { original_name: name, mime_type: mime, storage_key: key } = analysis.file;
    const content = await extractContent(await getObject(key), mime);
    const { result, model, usage } = await analyzeContract(content, name);
    const cost = await usageCost(usage);

    await analyses.update(analysisId, {
      status: 'done',
      result,
      model,
      ...cost,
      completed_at: new Date().toISOString(),
    });
    console.log(`analysis ${analysisId} done`);
  } catch (err) {
    const { message, transient } = classify(err);
    console.error(`analysis ${analysisId} attempt ${attempt} failed:`, err.message);

    if (transient && attempt < config.maxAttempts) {
      await analyses.update(analysisId, { status: 'pending' });
      await publishDelayed({ analysisId }, { 'x-attempt': attempt + 1 }, config.retryDelayMs * attempt);
      return;
    }
    await analyses.update(analysisId, { status: 'failed', error: message });
  }
}
