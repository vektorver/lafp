import { useState } from 'react';
import { Link, NavLink, useMatch, useNavigate } from 'react-router-dom';
import { PanelLeftClose, SquarePen, Trash2 } from 'lucide-react';
import { useChats } from '../context/ChatsContext.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import Logo from './Logo.jsx';
import UserMenu from './UserMenu.jsx';

const DAY = 24 * 60 * 60 * 1000;

// Группировка по дате создания
function groupChats(chats) {
  const today = new Date().setHours(0, 0, 0, 0);
  const groups = [
    { title: 'Сегодня', from: today, items: [] },
    { title: 'Вчера', from: today - DAY, items: [] },
    { title: 'Последние 7 дней', from: today - 7 * DAY, items: [] },
    { title: 'Последние 30 дней', from: today - 30 * DAY, items: [] },
    { title: 'Ранее', from: -Infinity, items: [] },
  ];
  for (const chat of chats) {
    const created = new Date(chat.created_at).getTime();
    groups.find((g) => created >= g.from).items.push(chat);
  }
  return groups.filter((g) => g.items.length);
}

export default function Sidebar({ onClose }) {
  const { chats, loading, error, remove } = useChats();
  const navigate = useNavigate();
  const activeMatch = useMatch('/chats/:id');
  const [toDelete, setToDelete] = useState(null);

  async function confirmRemove() {
    await remove(toDelete.id);
    if (activeMatch?.params.id === toDelete.id) navigate('/', { replace: true });
    setToDelete(null);
  }

  return (
    <aside className="sidebar">
      <div className="sidebar__top">
        <Link to="/" aria-label="На главную">
          <Logo />
        </Link>
        <button type="button" className="icon-btn icon-btn--plain" aria-label="Скрыть панель" onClick={onClose}>
          <PanelLeftClose size={18} />
        </button>
      </div>

      <Link to="/" className="sidebar__new">
        <SquarePen size={16} />
        Новый чат
      </Link>

      <nav className="sidebar__chats">
        {error && <div className="sidebar__hint">{error}</div>}
        {!loading && !error && chats.length === 0 && (
          <div className="sidebar__hint">Здесь появятся чаты с загруженными контрактами</div>
        )}

        {groupChats(chats).map((group) => (
          <div key={group.title} className="sidebar__group">
            <div className="sidebar__group-title">{group.title}</div>
            {group.items.map((chat) => (
              <div key={chat.id} className="sidebar__item">
                <NavLink
                  to={`/chats/${chat.id}`}
                  className={({ isActive }) => `sidebar__link ${isActive ? 'is-active' : ''}`}
                  title={chat.title}
                >
                  {chat.title}
                </NavLink>
                <button
                  type="button"
                  className="sidebar__delete"
                  aria-label="Удалить чат"
                  onClick={() => setToDelete(chat)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar__bottom">
        <UserMenu />
      </div>

      {toDelete && (
        <ConfirmDialog
          title="Удалить чат?"
          text={`Чат «${toDelete.title}» и загруженный файл будут удалены без возможности восстановления.`}
          onConfirm={confirmRemove}
          onCancel={() => setToDelete(null)}
        />
      )}
    </aside>
  );
}
