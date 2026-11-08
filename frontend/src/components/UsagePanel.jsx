import { useEffect, useState } from 'react';
import { adminApi } from '../api/admin.js';
import { formatNumber, formatRub } from '../utils/format.js';

const DAY = 24 * 60 * 60 * 1000;

const PERIODS = [
  { key: 'today', label: 'Сегодня', days: 1 },
  { key: '7d', label: '7 дней', days: 7 },
  { key: '30d', label: '30 дней', days: 30 },
  { key: 'all', label: 'Всё время', days: null },
];

const dayFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

// Начало периода по локальному времени администратора
function periodParams(days) {
  const params = { tz: Intl.DateTimeFormat().resolvedOptions().timeZone };
  if (days) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    params.from = new Date(start.getTime() - (days - 1) * DAY).toISOString();
  }
  return params;
}

function Tile({ label, value, hint }) {
  return (
    <div className="card stat">
      <div className="stat__label">{label}</div>
      <div className="stat__value">{value}</div>
      {hint && <div className="stat__hint">{hint}</div>}
    </div>
  );
}

export default function UsagePanel() {
  const [period, setPeriod] = useState('30d');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const { days } = PERIODS.find((p) => p.key === period);
    setError('');
    adminApi
      .usage(periodParams(days))
      .then(setData)
      .catch((err) => setError(err.message));
  }, [period]);

  const s = data?.summary;

  return (
    <div className="usage">
      <div className="usage__periods">
        {PERIODS.map((p) => (
          <button
            key={p.key}
            type="button"
            className={`chip ${period === p.key ? 'is-active' : ''}`}
            onClick={() => setPeriod(p.key)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {error && <div className="form__error">{error}</div>}

      {s && (
        <>
          <div className="usage__stats">
            <Tile label="Стоимость" value={formatRub(s.cost_rub)} hint="по ценам Cloud.ru" />
            <Tile label="Анализов" value={formatNumber(s.analyses)} />
            <Tile
              label="Входные токены"
              value={formatNumber(s.input_tokens)}
              hint={s.cached_tokens ? `из них из кэша ${formatNumber(s.cached_tokens)}` : null}
            />
            <Tile label="Выходные токены" value={formatNumber(s.output_tokens)} />
          </div>

          <section className="usage__section">
            <h2 className="usage__title">По пользователям</h2>
            <div className="card table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Пользователь</th>
                    <th className="table__num">Анализов</th>
                    <th className="table__num">Входные</th>
                    <th className="table__num">Выходные</th>
                    <th className="table__num">Стоимость</th>
                  </tr>
                </thead>
                <tbody>
                  {data.byUser.map((u) => (
                    <tr key={u.user_id}>
                      <td>
                        <div>{u.name}</div>
                        <div className="table__muted">{u.email}</div>
                      </td>
                      <td className="table__num">{formatNumber(u.analyses)}</td>
                      <td className="table__num">{formatNumber(u.input_tokens)}</td>
                      <td className="table__num">{formatNumber(u.output_tokens)}</td>
                      <td className="table__num">{formatRub(u.cost_rub)}</td>
                    </tr>
                  ))}
                  {data.byUser.length === 0 && (
                    <tr>
                      <td colSpan={5} className="table__empty">Нет анализов за период</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="usage__section">
            <h2 className="usage__title">По дням</h2>
            <div className="card table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>День</th>
                    <th className="table__num">Анализов</th>
                    <th className="table__num">Входные</th>
                    <th className="table__num">Выходные</th>
                    <th className="table__num">Стоимость</th>
                  </tr>
                </thead>
                <tbody>
                  {data.byDay.map((d) => (
                    <tr key={d.day}>
                      <td>{dayFormat.format(new Date(`${d.day}T00:00:00`))}</td>
                      <td className="table__num">{formatNumber(d.analyses)}</td>
                      <td className="table__num">{formatNumber(d.input_tokens)}</td>
                      <td className="table__num">{formatNumber(d.output_tokens)}</td>
                      <td className="table__num">{formatRub(d.cost_rub)}</td>
                    </tr>
                  ))}
                  {data.byDay.length === 0 && (
                    <tr>
                      <td colSpan={5} className="table__empty">Нет анализов за период</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
