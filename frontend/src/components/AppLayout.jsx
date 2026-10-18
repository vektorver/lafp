import { useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { ChatsProvider } from '../context/ChatsContext.jsx';
import { SidebarContext } from '../context/SidebarContext.jsx';
import Sidebar from './Sidebar.jsx';
import '../styles/layout.css';
import '../styles/home.css';
import '../styles/app.css';

const MOBILE_QUERY = '(max-width: 860px)';

export default function AppLayout() {
  const [open, setOpen] = useState(() => !window.matchMedia(MOBILE_QUERY).matches);
  const location = useLocation();

  // На мобильных панель закрывается после перехода
  useEffect(() => {
    if (window.matchMedia(MOBILE_QUERY).matches) setOpen(false);
  }, [location.pathname]);

  const sidebar = useMemo(() => ({ open, setOpen }), [open]);

  return (
    <ChatsProvider>
      <SidebarContext.Provider value={sidebar}>
        <div className={`app ${open ? 'is-sidebar-open' : ''}`}>
          <Sidebar onClose={() => setOpen(false)} />
          <div className="app__backdrop" onClick={() => setOpen(false)} />
          <div className="app__main">
            <Outlet />
          </div>
        </div>
      </SidebarContext.Provider>
    </ChatsProvider>
  );
}
