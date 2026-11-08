const LEVELS = ['high', 'medium', 'low'];

const str = (value) => (typeof value === 'string' && value.trim() ? value.trim() : null);
const list = (value) => (Array.isArray(value) ? value : []);

// Не все модели строго соблюдают схему: убираем обёртки и приводим поля к ожидаемому виду
export function parseResult(content) {
  const raw = String(content ?? '').replace(/<think>[\s\S]*?<\/think>/g, '');
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) throw new SyntaxError('no json in model response');

  const data = JSON.parse(raw.slice(start, end + 1));
  const summary = str(data.summary);
  if (!summary) throw new SyntaxError('no summary in model response');

  return {
    is_contract: data.is_contract !== false,
    summary,
    parties: {
      player: str(data.parties?.player),
      club: str(data.parties?.club),
      agent: str(data.parties?.agent),
    },
    term: {
      start: str(data.term?.start),
      end: str(data.term?.end),
      note: str(data.term?.note),
    },
    key_points: list(data.key_points)
      .map((p) => ({ title: str(p?.title), text: str(p?.text) }))
      .filter((p) => p.title && p.text),
    risks: list(data.risks)
      .map((r) => ({
        title: str(r?.title),
        text: str(r?.text),
        level: LEVELS.includes(r?.level) ? r.level : 'medium',
      }))
      .filter((r) => r.title && r.text),
    questions: list(data.questions).map(str).filter(Boolean),
  };
}
