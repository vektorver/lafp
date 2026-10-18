import { Bell, PanelLeftOpen } from 'lucide-react';
import { useSidebar } from '../context/SidebarContext.jsx';

export default function Topbar({ title, children }) {
  const { open, setOpen } = useSidebar();

  return (
    <header className="topbar">
      {!open && (
        <button type="button" className="icon-btn icon-btn--plain" aria-label="Показать панель" onClick={() => setOpen(true)}>
          <PanelLeftOpen size={18} />
        </button>
      )}
      <div className="topbar__title" title={title}>{title}</div>
      <div className="topbar__actions">
        {children}
        <button type="button" className="topbar__link">Как это работает</button>
        <button type="button" className="icon-btn" aria-label="Уведомления">
          <Bell size={16} />
        </button>
      </div>
    </header>
  );
}
