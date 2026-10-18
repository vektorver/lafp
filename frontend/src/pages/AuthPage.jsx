import { Link } from 'react-router-dom';
import { Award, Clock, ShieldCheck, TriangleAlert } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import LoginForm from '../components/LoginForm.jsx';
import RegisterForm from '../components/RegisterForm.jsx';
import '../styles/auth.css';

const FEATURES = [
  {
    icon: Clock,
    title: 'Анализ за 10–20 минут',
    text: 'Искусственный интеллект мгновенно разберет сложные пункты и сформирует подробный отчет.',
  },
  {
    icon: TriangleAlert,
    title: 'Штрафы и автопродление',
    text: 'Выявим скрытые санкции, опции продления и лазейки, которые могут привязать вас к клубу.',
  },
  {
    icon: Award,
    title: 'Учёт правил РФС и FIFA',
    text: 'Проверка на соответствие актуальным регламентам и защитным периодам трансферного рынка.',
  },
];

export default function AuthPage({ mode }) {
  return (
    <div className="auth">
      <aside className="auth__promo">
        <Logo />

        <div className="auth__promo-body">
          <h1 className="auth__title">Понимайте футбольный контракт до подписи</h1>
          <p className="auth__lead">
            LAFP помогает выявлять скрытые риски, невыгодные условия и объясняет юридические
            формулировки простым языком.
          </p>

          <ul className="features">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="features__item">
                <span className="features__icon">
                  <Icon size={18} />
                </span>
                <div>
                  <div className="features__title">{title}</div>
                  <div className="features__text">{text}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="auth__footnote">
          <ShieldCheck size={14} />
          Разработано спортивными юристами совместно с AI
        </div>
      </aside>

      <main className="auth__main">
        <div className="card auth-card">
          <nav className="tabs">
            <Link to="/login" className={`tabs__item ${mode === 'login' ? 'is-active' : ''}`}>
              Войти
            </Link>
            <Link to="/register" className={`tabs__item ${mode === 'register' ? 'is-active' : ''}`}>
              Регистрация
            </Link>
          </nav>

          {mode === 'login' ? <LoginForm /> : <RegisterForm />}
        </div>
      </main>
    </div>
  );
}
