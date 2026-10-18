import {
  ArrowUpRight,
  CalendarClock,
  FileLock2,
  Info,
  Paperclip,
  RefreshCw,
  TriangleAlert,
  Wallet,
} from 'lucide-react';
import Header from '../components/Header.jsx';
import '../styles/home.css';

const TOPICS = ['Агентский процент', 'Оспорить штраф клуба', 'Защитный период FIFA', 'Задержка зарплаты'];

const PLANS = [
  { title: 'Экспресс', text: 'Основные риски за 10 минут', price: '990 ₽' },
  { title: 'Полный анализ', text: 'Детальный разбор всех условий', price: '2 490 ₽', badge: 'Популярный' },
  { title: 'С консультацией', text: 'Анализ + 30 мин с юристом', price: '5 990 ₽' },
];

const SECTIONS = [
  { icon: CalendarClock, title: 'Срок и расторжение' },
  { icon: Wallet, title: 'Зарплата и бонусы' },
  { icon: TriangleAlert, title: 'Штрафы' },
  { icon: RefreshCw, title: 'Автопродление' },
];

export default function HomePage() {
  return (
    <div className="home">
      <Header />

      <main className="home__main">
        <section className="hero">
          <span className="hero__icon">
            <FileLock2 size={20} />
          </span>
          <h1 className="hero__title">Чем могу помочь?</h1>
          <p className="hero__text">
            Загрузите футбольный контракт или задайте интересующий вас вопрос по спортивному праву
          </p>
          <div className="chips">
            {TOPICS.map((t) => (
              <button key={t} type="button" className="chip">{t}</button>
            ))}
          </div>
        </section>

        <section className="card composer">
          <textarea
            className="composer__input"
            rows={3}
            placeholder="Вставьте текст контракта или задайте вопрос..."
          />
          <div className="composer__bar">
            <button type="button" className="btn btn--outline btn--sm">
              <Paperclip size={14} />
              Прикрепить файл
            </button>
            <span className="composer__hint">PDF, DOCX до 25 МБ</span>
            <button type="button" className="composer__send" aria-label="Отправить">
              <ArrowUpRight size={18} />
            </button>
          </div>
        </section>

        <section className="pricing">
          <h2 className="section-title">Стоимость анализа</h2>
          <div className="card pricing__card">
            {PLANS.map((p) => (
              <div key={p.title} className="plan">
                <div className="plan__info">
                  <div className="plan__title">
                    {p.title}
                    {p.badge && <span className="badge">{p.badge}</span>}
                  </div>
                  <div className="plan__text">{p.text}</div>
                </div>
                <div className="plan__price">{p.price}</div>
                <button type="button" className="btn btn--ghost btn--sm">Выбрать</button>
              </div>
            ))}
            <p className="pricing__note">Оплата после загрузки контракта. Возврат, если анализ не выполнен.</p>
          </div>
        </section>

        <p className="disclaimer">
          <Info size={14} />
          AI-анализ не заменяет полноценную консультацию спортивного юриста
        </p>

        <section className="sections">
          <h3 className="sections__title">Типовые разделы для анализа контрактов</h3>
          <div className="sections__grid">
            {SECTIONS.map(({ icon: Icon, title }) => (
              <div key={title} className="card section-card">
                <span className="section-card__icon">
                  <Icon size={16} />
                </span>
                {title}
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
