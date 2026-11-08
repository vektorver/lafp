import mammoth from 'mammoth';
import { extractText, getDocumentProxy } from 'unpdf';

const PDF = 'application/pdf';
const MAX_CHARS = 150_000;
// Меньше этого объёма текста PDF считается сканом
const MIN_PDF_TEXT = 300;

export class UnreadableDocumentError extends Error {}
export class ScannedDocumentError extends UnreadableDocumentError {}

function normalize(text) {
  return text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

export async function extractContent(buffer, mimeType) {
  let text;
  try {
    if (mimeType === PDF) {
      const pdf = await getDocumentProxy(new Uint8Array(buffer));
      ({ text } = await extractText(pdf, { mergePages: true }));
    } else {
      ({ value: text } = await mammoth.extractRawText({ buffer }));
    }
  } catch (err) {
    throw new UnreadableDocumentError(err.message);
  }

  text = normalize(text || '');

  if (mimeType === PDF && text.length < MIN_PDF_TEXT) throw new ScannedDocumentError('no text layer');
  if (!text) throw new UnreadableDocumentError('empty document');

  return { text: text.slice(0, MAX_CHARS), truncated: text.length > MAX_CHARS };
}
