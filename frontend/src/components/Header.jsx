import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, ChevronDown, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';

function firstName(name = '') {
  return name.trim().split(/\s+/)[0] || '';
}

export default function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (!menuRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const name = firstName(user?.name);

  return (
    <header className="header">
      <Logo />

      <nav className="header__nav">
        <Link to="/" className="header__link is-active">Мои анализы</Link>
        <button type="button" className="header__link">Как это работает</button>
      </nav>

      <div className="header__actions">
        <button type="button" className="icon-btn" aria-label="Уведомления">
          <Bell size={16} />
        </button>

        <div className="user-menu" ref={menuRef}>
          <button type="button" className="user-menu__trigger" onClick={() => setOpen((v) => !v)}>
            <span className="avatar">{name.charAt(0).toUpperCase()}</span>
            <span className="user-menu__name">{name}</span>
            <ChevronDown size={14} />
          </button>

          {open && (
            <div className="user-menu__dropdown">
              <div className="user-menu__email">{user?.email}</div>
              <button type="button" className="user-menu__item" onClick={logout}>
                <LogOut size={14} />
                Выйти
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
