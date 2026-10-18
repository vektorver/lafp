import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import PasswordInput from './PasswordInput.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate({ name, email, password, terms }) {
  if (!name.trim()) return 'Укажите имя';
  if (!EMAIL_RE.test(email.trim())) return 'Некорректный email';
  if (password.length < 8) return 'Пароль должен содержать минимум 8 символов';
  if (!terms) return 'Необходимо принять условия использования';
  return '';
}

export default function RegisterForm() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', terms: true });
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const onChange = (e) => {
    const { name, type, value, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  async function onSubmit(e) {
    e.preventDefault();
    const message = validate(form);
    setError(message);
    if (message) return;

    setPending(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
    } catch (err) {
      setError(err.message);
      setPending(false);
    }
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <div className="form__head">
        <div className="form__title">Новый аккаунт</div>
        <div className="form__subtitle">Регистрация за 1 минуту</div>
      </div>

      <label className="field">
        <span className="field__label">Имя</span>
        <input
          className="input"
          name="name"
          placeholder="Алексей Иванов"
          autoComplete="name"
          maxLength={100}
          value={form.name}
          onChange={onChange}
        />
      </label>

      <label className="field">
        <span className="field__label">Email</span>
        <input
          className="input"
          type="email"
          name="email"
          placeholder="player@club.ru"
          autoComplete="email"
          value={form.email}
          onChange={onChange}
        />
      </label>

      <label className="field">
        <span className="field__label">Пароль</span>
        <PasswordInput
          name="password"
          placeholder="Придумайте сложный пароль"
          autoComplete="new-password"
          value={form.password}
          onChange={onChange}
        />
      </label>

      <label className="checkbox">
        <input type="checkbox" name="terms" checked={form.terms} onChange={onChange} />
        <span>Принимаю условия использования</span>
      </label>

      {error && <div className="form__error">{error}</div>}

      <button type="submit" className="btn btn--primary btn--block" disabled={pending}>
        {pending ? 'Создание…' : 'Создать аккаунт'}
      </button>
    </form>
  );
}
