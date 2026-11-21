import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../api/admin.js';
import ConfirmDialog from './ConfirmDialog.jsx';
import { formatDateTime, formatPrice } from '../utils/format.js';

const EMPTY = { pipeline: '', title: '', description: '', price_rub: '' };

function TariffDialog({ tariff, pipelines, onSave, onCancel }) {
  const [form, setForm] = useState(() =>
    tariff
      ? {
          pipeline: tariff.pipeline,
          title: tariff.title,
          description: tariff.description || '',
          price_rub: String(Number(tariff.price_rub)),
        }
      : { ...EMPTY, pipeline: pipelines.length === 1 ? pipelines[0].code : '' },
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !pending && onCancel();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [pending, onCancel]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const pipeline = pipelines.find((p) => p.code === form.pipeline);

  async function submit(e) {
    e.preventDefault();
    setPending(true);
    setError('');
    try {
      await onSave(form);
    } catch (err) {
      setError(err.message);
      setPending(false);
    }
  }

  return (
    <div className="dialog-backdrop" onMouseDown={() => !pending && onCancel()}>
      <form
        className="card dialog tariff-form"
        role="dialog"
        aria-modal="true"
        onMouseDown={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <div className="dialog__title">{tariff ? 'Изменить тариф' : 'Новый тариф'}</div>

        <label className="tariff-form__field">
          <span className="tariff-form__label">Пайплайн</span>
          <select className="input" value={form.pipeline} onChange={set('pipeline')} required autoFocus>
            <option value="" disabled>Выберите пайплайн</option>
            {pipelines.map((p) => (
              <option key={p.code} value={p.code}>{p.code}</option>
            ))}
          </select>
          {pipeline && <span className="tariff-form__hint">{pipeline.description}</span>}
        </label>

        <label className="tariff-form__field">
          <span className="tariff-form__label">Название</span>
          <input
            className="input"
            value={form.title}
            onChange={set('title')}
            maxLength={100}
            placeholder="Например, Полный анализ"
            required
          />
        </label>

        <label className="tariff-form__field">
          <span className="tariff-form__label">Описание</span>
          <input
            className="input"
            value={form.description}
            onChange={set('description')}
            maxLength={255}
            placeholder="Необязательно"
          />
        </label>

        <label className="tariff-form__field">
          <span className="tariff-form__label">Цена, ₽</span>
          <input
            className="input"
            value={form.price_rub}
            onChange={set('price_rub')}
            inputMode="decimal"
            placeholder="2490"
            required
          />
        </label>

        {error && <div className="form__error">{error}</div>}

        <div className="dialog__actions">
          <button type="button" className="btn btn--outline" onClick={onCancel} disabled={pending}>
            Отмена
          </button>
          <button type="submit" className="btn btn--primary" disabled={pending}>
            {pending ? 'Сохранение…' : 'Сохранить'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function TariffsPanel() {
  const [tariffs, setTariffs] = useState([]);
  const [pipelines, setPipelines] = useState([]);
  const [error, setError] = useState('');
  // null — закрыт, {} — новый тариф, иначе редактируемый
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(() => {
    setError('');
    return Promise.all([adminApi.tariffs(), adminApi.pipelines()])
      .then(([t, p]) => {
        setTariffs(t.tariffs);
        setPipelines(p.pipelines);
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function save(form) {
    if (editing.id) await adminApi.updateTariff(editing.id, form);
    else await adminApi.createTariff(form);
    setEditing(null);
    await load();
  }

  async function remove() {
    await adminApi.removeTariff(toDelete.id);
    setTariffs((list) => list.filter((t) => t.id !== toDelete.id));
    setToDelete(null);
  }

  return (
    <div className="tariffs">
      <div className="tariffs__bar">
        <span className="tariffs__text">Тарифы доступны пользователям для выбора перед загрузкой контракта</span>
        <button type="button" className="btn btn--primary btn--sm" onClick={() => setEditing({})}>
          <Plus size={15} />
          Добавить тариф
        </button>
      </div>

      {error && <div className="form__error">{error}</div>}

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Название</th>
              <th>Пайплайн</th>
              <th className="table__num">Цена</th>
              <th>Изменён</th>
              <th aria-label="Действия" />
            </tr>
          </thead>
          <tbody>
            {tariffs.map((t) => (
              <tr key={t.id}>
                <td>
                  <div>{t.title}</div>
                  {t.description && <div className="table__muted">{t.description}</div>}
                </td>
                <td><code className="tariffs__code">{t.pipeline}</code></td>
                <td className="table__num">{formatPrice(t.price_rub)}</td>
                <td className="table__muted">{formatDateTime(t.updated_at)}</td>
                <td className="table__actions">
                  <div className="tariffs__actions">
                    <button
                      type="button"
                      className="icon-btn icon-btn--plain"
                      aria-label="Изменить тариф"
                      title="Изменить"
                      onClick={() => setEditing(t)}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      aria-label="Удалить тариф"
                      title="Удалить"
                      onClick={() => setToDelete(t)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {tariffs.length === 0 && (
              <tr>
                <td colSpan={5} className="table__empty">
                  Тарифов нет — пользователи не смогут отправить контракт на анализ
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <TariffDialog
          tariff={editing.id ? editing : null}
          pipelines={pipelines}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          title="Удалить тариф?"
          text={`Тариф «${toDelete.title}» пропадёт из выбора. Уже загруженные контракты сохранят его название и цену.`}
          onConfirm={remove}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
