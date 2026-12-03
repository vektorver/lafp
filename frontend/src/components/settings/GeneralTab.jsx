import { useRef, useState } from 'react';
import { Camera, Check, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { profileApi } from '../../api/profile.js';
import { squareImage } from '../../utils/image.js';
import Avatar from '../Avatar.jsx';
import PasswordInput from '../PasswordInput.jsx';

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

function useAction() {
  const [state, setState] = useState({ pending: false, error: '', done: false });

  async function run(fn) {
    setState({ pending: true, error: '', done: false });
    try {
      await fn();
      setState({ pending: false, error: '', done: true });
      return true;
    } catch (err) {
      setState({ pending: false, error: err.message, done: false });
      return false;
    }
  }

  return [state, run, () => setState((s) => ({ ...s, done: false }))];
}

function Saved({ text = 'Сохранено' }) {
  return (
    <span className="settings__saved">
      <Check size={14} />
      {text}
    </span>
  );
}

function AvatarSection() {
  const { user, updateUser } = useAuth();
  const inputRef = useRef(null);
  const [state, run] = useAction();

  function pick(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    run(async () => {
      if (!IMAGE_TYPES.includes(file.type)) throw new Error('Выберите изображение PNG, JPEG или WebP');
      const { user } = await profileApi.uploadAvatar(await squareImage(file));
      updateUser(user);
    });
  }

  const remove = () => run(async () => updateUser((await profileApi.removeAvatar()).user));

  return (
    <div className="settings__section">
      <div className="settings__label">Фото профиля</div>
      <div className="settings__avatar">
        <Avatar user={user} size="lg" />
        <div className="settings__avatar-actions">
          <div className="settings__row">
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={() => inputRef.current.click()}
              disabled={state.pending}
            >
              <Camera size={14} />
              {user.avatar_url ? 'Заменить' : 'Загрузить'}
            </button>
            {user.avatar_url && (
              <button type="button" className="btn btn--outline btn--sm" onClick={remove} disabled={state.pending}>
                <Trash2 size={14} />
                Удалить
              </button>
            )}
          </div>
          <div className="settings__hint">PNG, JPEG или WebP. Фото обрезается до квадрата.</div>
        </div>
        <input ref={inputRef} type="file" accept={IMAGE_TYPES.join(',')} onChange={pick} hidden />
      </div>
      {state.error && <div className="form__error">{state.error}</div>}
    </div>
  );
}

function NameSection() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user.name);
  const [state, run, reset] = useAction();
  const trimmed = name.trim();

  function submit(e) {
    e.preventDefault();
    run(async () => updateUser((await profileApi.rename(trimmed)).user));
  }

  return (
    <form className="settings__section" onSubmit={submit}>
      <label className="settings__label" htmlFor="settings-name">Имя</label>
      <div className="settings__row">
        <input
          id="settings-name"
          className="input"
          value={name}
          maxLength={100}
          onChange={(e) => {
            setName(e.target.value);
            reset();
          }}
        />
        <button
          type="submit"
          className="btn btn--outline"
          disabled={state.pending || !trimmed || trimmed === user.name}
        >
          Сохранить
        </button>
      </div>
      <div className="settings__hint">
        {state.done ? <Saved /> : `Email: ${user.email}`}
      </div>
      {state.error && <div className="form__error">{state.error}</div>}
    </form>
  );
}

const EMPTY_PASSWORDS = { current: '', next: '', repeat: '' };

function PasswordSection() {
  const [values, setValues] = useState(EMPTY_PASSWORDS);
  const [state, run, reset] = useAction();

  const field = (key) => ({
    value: values[key],
    onChange: (e) => {
      setValues((v) => ({ ...v, [key]: e.target.value }));
      reset();
    },
  });

  async function submit(e) {
    e.preventDefault();
    const ok = await run(async () => {
      if (values.next.length < 8) throw new Error('Новый пароль должен содержать минимум 8 символов');
      if (values.next !== values.repeat) throw new Error('Новые пароли не совпадают');
      await profileApi.changePassword(values.current, values.next);
    });
    if (ok) setValues(EMPTY_PASSWORDS);
  }

  const filled = values.current && values.next && values.repeat;

  return (
    <form className="settings__section" onSubmit={submit}>
      <div className="settings__label">Смена пароля</div>
      <PasswordInput placeholder="Текущий пароль" autoComplete="current-password" {...field('current')} />
      <PasswordInput placeholder="Новый пароль" autoComplete="new-password" {...field('next')} />
      <PasswordInput placeholder="Повторите новый пароль" autoComplete="new-password" {...field('repeat')} />
      {state.error && <div className="form__error">{state.error}</div>}
      <div className="settings__row">
        <button type="submit" className="btn btn--outline" disabled={state.pending || !filled}>
          Изменить пароль
        </button>
        {state.done && <Saved text="Пароль изменён" />}
      </div>
    </form>
  );
}

export default function GeneralTab() {
  return (
    <>
      <AvatarSection />
      <NameSection />
      <PasswordSection />
    </>
  );
}
