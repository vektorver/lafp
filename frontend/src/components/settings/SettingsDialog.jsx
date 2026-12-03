import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CreditCard, Palette, UserRound, X } from 'lucide-react';
import GeneralTab from './GeneralTab.jsx';
import AppearanceTab from './AppearanceTab.jsx';
import PaymentTab from './PaymentTab.jsx';
import '../../styles/settings.css';

const TABS = [
  { id: 'general', label: 'Главные', icon: UserRound, Component: GeneralTab },
  { id: 'appearance', label: 'Внешний вид', icon: Palette, Component: AppearanceTab },
  { id: 'payment', label: 'Оплата', icon: CreditCard, Component: PaymentTab },
];

export default function SettingsDialog({ onClose }) {
  const [tab, setTab] = useState(TABS[0].id);
  const { Component, label } = TABS.find((t) => t.id === tab);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    <div className="dialog-backdrop" onMouseDown={onClose}>
      <div
        className="card settings"
        role="dialog"
        aria-modal="true"
        aria-label="Настройки"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <nav className="settings__nav">
          <div className="settings__title">Настройки</div>
          {TABS.map(({ id, label: tabLabel, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`settings__tab ${id === tab ? 'is-active' : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={16} />
              {tabLabel}
            </button>
          ))}
        </nav>

        <section className="settings__body">
          <header className="settings__head">
            <h2 className="settings__heading">{label}</h2>
            <button type="button" className="icon-btn icon-btn--plain" onClick={onClose} aria-label="Закрыть">
              <X size={18} />
            </button>
          </header>
          <div className="settings__content">
            <Component />
          </div>
        </section>
      </div>
    </div>,
    document.body,
  );
}
