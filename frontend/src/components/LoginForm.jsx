import { useState } from 'react';
import { Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import PasswordInput from './PasswordInput.jsx';
import GoogleIcon from './GoogleIcon.jsx';

export default function LoginForm() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setPending(true);
    try {
      await login(form.email, form.password);
    } catch (err) {
      setError(err.message);
      setPending(false);
    }
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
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
          required
        />
      </label>

      <label className="field">
        <span className="field__label">Пароль</span>
        <PasswordInput
          name="password"
          placeholder="••••••••"
          autoComplete="current-password"
          value={form.password}
          onChange={onChange}
          required
        />
      </label>

      <div className="form__aside">
        <button type="button" className="link">Забыли пароль?</button>
      </div>

      {error && <div className="form__error">{error}</div>}

      <button type="submit" className="btn btn--primary btn--block" disabled={pending}>
        {pending ? 'Вход…' : 'Войти'}
      </button>

      <div className="divider">или</div>

      <button type="button" className="btn btn--outline btn--block">
        <GoogleIcon />
        Войти через Google
      </button>

      <div className="form__note">
        <Lock size={13} />
        Документы зашифрованы и защищены
      </div>
    </form>
  );
}
