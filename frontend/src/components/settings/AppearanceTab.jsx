import { useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { getTheme, setTheme } from '../../utils/theme.js';

const OPTIONS = [
  { id: 'light', label: 'Светлая', icon: Sun },
  { id: 'dark', label: 'Тёмная', icon: Moon },
  { id: 'system', label: 'Как в системе', icon: Monitor },
];

export default function AppearanceTab() {
  const [theme, setValue] = useState(getTheme);

  function choose(id) {
    setTheme(id);
    setValue(id);
  }

  return (
    <div className="settings__section">
      <div className="settings__label">Тема</div>
      <div className="theme-options" role="radiogroup" aria-label="Тема">
        {OPTIONS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={theme === id}
            className={`theme-option ${theme === id ? 'is-active' : ''}`}
            onClick={() => choose(id)}
          >
            <span className={`theme-option__preview theme-option__preview--${id}`}>
              <span className="theme-option__bar" />
              <span className="theme-option__line" />
              <span className="theme-option__line theme-option__line--short" />
            </span>
            <span className="theme-option__label">
              <Icon size={14} />
              {label}
            </span>
          </button>
        ))}
      </div>
      <div className="settings__hint">
        «Как в системе» переключает тему вслед за настройкой устройства.
      </div>
    </div>
  );
}
