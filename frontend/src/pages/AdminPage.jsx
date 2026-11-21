import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { adminApi } from '../api/admin.js';
import { useAuth } from '../context/AuthContext.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Topbar from '../components/Topbar.jsx';
import UsagePanel from '../components/UsagePanel.jsx';
import TariffsPanel from '../components/TariffsPanel.jsx';
import { formatDateTime, formatNumber, formatPrice, formatSize, formatRub } from '../utils/format.js';

const TABS = [
  { key: 'users', label: 'Пользователи' },
  { key: 'files', label: 'Файлы' },
  { key: 'tariffs', label: 'Тарифы' },
  { key: 'usage', label: 'Расход' },
];

const STATUS = { pending: 'В очереди', processing: 'Выполняется', failed: 'Ошибка' };

function AnalysisUsage({ analysis }) {
  if (!analysis) return <span className="table__muted">—</span>;
  if (analysis.status !== 'done') return <span className="table__muted">{STATUS[analysis.status]}</span>;
  // Анализы до появления учёта расхода
  if (analysis.input_tokens === null) return <span className="table__muted">нет данных</span>;
  return (
    <>
      <div>{formatRub(analysis.cost_rub)}</div>
      <div className="table__muted">
        {formatNumber((analysis.input_tokens ?? 0) + (analysis.output_tokens ?? 0))} токенов
      </div>
    </>
  );
}

export default function AdminPage() {
  const { user: me } = useAuth();
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(null);

  const load = useCallback(() => {
    setError('');
    Promise.all([adminApi.users(), adminApi.files()])
      .then(([u, f]) => {
        setUsers(u.users);
        setFiles(f.files);
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(load, [load]);

  function askRemoveUser(user) {
    setConfirm({
      title: 'Удалить пользователя?',
      text: `Пользователь ${user.email} будет удалён вместе со всеми чатами и загруженными файлами. Действие необратимо.`,
      action: async () => {
        await adminApi.removeUser(user.id);
        load();
      },
    });
  }

  function askRemoveFile(file) {
    setConfirm({
      title: 'Удалить файл?',
      text: `Файл «${file.original_name}» будет удалён из хранилища без возможности восстановления.`,
      action: async () => {
        await adminApi.removeFile(file.id);
        setFiles((list) => list.filter((f) => f.id !== file.id));
      },
    });
  }

  const counts = { users: users.length, files: files.length };

  return (
    <>
      <Topbar title="Админ-панель" />
      <main className="page page--wide">

        <nav className="segmented">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={`segmented__item ${tab === t.key ? 'is-active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
              {t.key in counts && <span className="segmented__count">{counts[t.key]}</span>}
            </button>
          ))}
        </nav>

        {error && <div className="form__error">{error}</div>}

        {tab === 'usage' && <UsagePanel />}
        {tab === 'tariffs' && <TariffsPanel />}

        {(tab === 'users' || tab === 'files') && (
          <div className="card table-wrap">
            {tab === 'users' ? (
              <table className="table">
                <thead>
                  <tr>
                    <th>Имя</th>
                    <th>Email</th>
                    <th>Роль</th>
                    <th>Дата регистрации</th>
                    <th aria-label="Действия" />
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`role role--${u.role}`}>
                          {u.role === 'admin' ? 'Администратор' : 'Пользователь'}
                        </span>
                      </td>
                      <td className="table__muted">{formatDateTime(u.created_at)}</td>
                      <td className="table__actions">
                        {u.id !== me.id && (
                          <button
                            type="button"
                            className="icon-btn icon-btn--danger"
                            aria-label="Удалить пользователя"
                            onClick={() => askRemoveUser(u)}
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={5} className="table__empty">Нет пользователей</td>
                    </tr>
                  )}
                </tbody>
              </table>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Файл</th>
                    <th>Размер</th>
                    <th>Автор</th>
                    <th>Загружен</th>
                    <th>Тариф</th>
                    <th>Анализ</th>
                    <th aria-label="Действия" />
                  </tr>
                </thead>
                <tbody>
                  {files.map((f) => (
                    <tr key={f.id}>
                      <td className="table__file" title={f.original_name}>{f.original_name}</td>
                      <td className="table__muted">{formatSize(f.size)}</td>
                      <td>
                        <div>{f.user.name}</div>
                        <div className="table__muted">{f.user.email}</div>
                      </td>
                      <td className="table__muted">{formatDateTime(f.created_at)}</td>
                      <td>
                        {f.analysis?.tariff_title ? (
                          <>
                            <div>{f.analysis.tariff_title}</div>
                            <div className="table__muted">{formatPrice(f.analysis.price_rub)}</div>
                          </>
                        ) : (
                          <span className="table__muted">—</span>
                        )}
                      </td>
                      <td><AnalysisUsage analysis={f.analysis} /></td>
                      <td className="table__actions">
                        <button
                          type="button"
                          className="icon-btn icon-btn--danger"
                          aria-label="Удалить файл"
                          onClick={() => askRemoveFile(f)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {files.length === 0 && (
                    <tr>
                      <td colSpan={7} className="table__empty">Нет загруженных файлов</td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}

        {confirm && (
          <ConfirmDialog
            title={confirm.title}
            text={confirm.text}
            onConfirm={async () => {
              await confirm.action();
              setConfirm(null);
            }}
            onCancel={() => setConfirm(null)}
          />
        )}
      </main>
    </>
  );
}
