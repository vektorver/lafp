import { useState } from 'react';
import { AlertCircle, RotateCcw, ShieldCheck } from 'lucide-react';

const LEVELS = {
  high: 'Высокий риск',
  medium: 'Стоит обсудить',
  low: 'Обратить внимание',
};

function Facts({ parties, term }) {
  const period = [term.start, term.end].filter(Boolean).join(' — ');
  const facts = [
    ['Игрок', parties.player],
    ['Клуб', parties.club],
    ['Агент', parties.agent],
    ['Срок', period],
  ].filter(([, value]) => value);

  if (!facts.length && !term.note) return null;

  return (
    <div className="analysis__facts">
      {facts.map(([label, value]) => (
        <div key={label} className="analysis__fact">
          <span className="analysis__fact-label">{label}</span>
          <span>{value}</span>
        </div>
      ))}
      {term.note && <div className="analysis__fact-note">{term.note}</div>}
    </div>
  );
}

function Result({ result }) {
  return (
    <>
      <section className="analysis__section">
        <h3 className="analysis__heading">Кратко</h3>
        <p className="analysis__summary">{result.summary}</p>
      </section>

      {result.is_contract && (
        <>
          <Facts parties={result.parties} term={result.term} />

          {result.key_points.length > 0 && (
            <section className="analysis__section">
              <h3 className="analysis__heading">Главные условия</h3>
              <ul className="analysis__points">
                {result.key_points.map((p, i) => (
                  <li key={i}>
                    <span className="analysis__point-title">{p.title}</span>
                    <span>{p.text}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {result.risks.length > 0 && (
            <section className="analysis__section">
              <h3 className="analysis__heading">На что обратить внимание</h3>
              <ul className="analysis__risks">
                {result.risks.map((r, i) => (
                  <li key={i} className={`risk risk--${r.level}`}>
                    <div className="risk__head">
                      <span className="risk__title">{r.title}</span>
                      <span className="risk__level">{LEVELS[r.level]}</span>
                    </div>
                    <div className="risk__text">{r.text}</div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {result.questions.length > 0 && (
            <section className="analysis__section">
              <h3 className="analysis__heading">Что уточнить перед подписанием</h3>
              <ul className="analysis__questions">
                {result.questions.map((q, i) => <li key={i}>{q}</li>)}
              </ul>
            </section>
          )}
        </>
      )}

      <p className="analysis__disclaimer">
        AI-анализ не заменяет полноценную консультацию спортивного юриста
      </p>
    </>
  );
}

export default function AnalysisCard({ analysis, onRetry }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function retry() {
    setPending(true);
    setError('');
    try {
      await onRetry(analysis.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="message message--assistant">
      <span className="message__avatar" aria-hidden="true">
        <ShieldCheck size={15} strokeWidth={2.25} />
      </span>
      <div className="card analysis">
        {(analysis.status === 'pending' || analysis.status === 'processing') && (
          <div className="analysis__progress">
            <span className="spinner" />
            <div>
              <div className="analysis__progress-title">Анализируем контракт…</div>
              <div className="analysis__progress-text">Обычно это занимает до минуты</div>
            </div>
          </div>
        )}

        {analysis.status === 'failed' && (
          <div className="analysis__failed">
            <div className="analysis__failed-text">
              <AlertCircle size={16} />
              {analysis.error || 'Не удалось выполнить анализ'}
            </div>
            {error && <div className="form__error">{error}</div>}
            <button type="button" className="btn btn--outline btn--sm" onClick={retry} disabled={pending}>
              <RotateCcw size={14} />
              Повторить анализ
            </button>
          </div>
        )}

        {analysis.status === 'done' && analysis.result && <Result result={analysis.result} />}
      </div>
    </div>
  );
}
