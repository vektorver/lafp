import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronsUpDown, LogOut, Settings, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';
import SettingsDialog from './settings/SettingsDialog.jsx';

export default function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (!menuRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const closeSettings = useCallback(() => setSettings(false), []);
  const name = user?.name?.trim() || '';
  const isAdmin = user?.role === 'admin';

  return (
    <div className="user-menu" ref={menuRef}>
      {open && (
        <div className="user-menu__dropdown">
          <div className="user-menu__email">{user?.email}</div>
          <button
            type="button"
            className="user-menu__item"
            onClick={() => {
              setOpen(false);
              setSettings(true);
            }}
          >
            <Settings size={14} />
            Настройки
          </button>
          {isAdmin && (
            <Link to="/admin" className="user-menu__item">
              <Shield size={14} />
              Админ-панель
            </Link>
          )}
          <button type="button" className="user-menu__item" onClick={logout}>
            <LogOut size={14} />
            Выйти
          </button>
        </div>
      )}

      <button type="button" className="user-menu__trigger" onClick={() => setOpen((v) => !v)}>
        <Avatar user={user} />
        <span className="user-menu__info">
          <span className="user-menu__name">{name}</span>
          {isAdmin && <span className="user-menu__role">Администратор</span>}
        </span>
        <ChevronsUpDown size={14} />
      </button>

      {settings && <SettingsDialog onClose={closeSettings} />}
    </div>
  );
}
