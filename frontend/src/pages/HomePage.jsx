import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarClock,
  Check,
  FileLock2,
  Info,
  RefreshCw,
  TriangleAlert,
  Wallet,
} from 'lucide-react';
import FileDrop from '../components/FileDrop.jsx';
import Topbar from '../components/Topbar.jsx';
import { useChats } from '../context/ChatsContext.jsx';
import { tariffsApi } from '../api/tariffs.js';
import { formatPrice } from '../utils/format.js';

const TOPICS = ['Агентский процент', 'Оспорить штраф клуба', 'Защитный период FIFA', 'Задержка зарплаты'];

const SECTIONS = [
  { icon: CalendarClock, title: 'Срок и расторжение' },
  { icon: Wallet, title: 'Зарплата и бонусы' },
  { icon: TriangleAlert, title: 'Штрафы' },
  { icon: RefreshCw, title: 'Автопродление' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { upload: uploadChat } = useChats();
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [tariffs, setTariffs] = useState(null);
  const [tariffsError, setTariffsError] = useState('');
  const [tariffId, setTariffId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    tariffsApi
      .list()
      .then(({ tariffs }) => setTariffs(tariffs))
      .catch((err) => setTariffsError(err.message));
  }, []);

  function selectFile(next) {
    setFile(next);
    setUploadError('');
  }

  async function send() {
    setUploading(true);
    setUploadError('');
    try {
      const chat = await uploadChat(file, tariffId);
      navigate(`/chats/${chat.id}`);
    } catch (err) {
      setUploadError(err.message);
      setUploading(false);
    }
  }

  const canSend = Boolean(file && tariffId) && !uploading;
  let hint = 'PDF, DOCX до 25 МБ';
  if (uploading) hint = 'Загрузка…';
  else if (file && !tariffId) hint = 'Выберите тариф';

  return (
    <>
      <Topbar />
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
          <FileDrop
            file={file}
            onFile={selectFile}
            onClear={() => setFile(null)}
            pending={uploading}
            error={uploadError}
          />

          <div className="divider composer__divider">или</div>

          <textarea
            className="composer__input"
            rows={2}
            placeholder="Вставьте текст контракта или задайте вопрос..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="composer__bar">
            <span className="composer__hint">{hint}</span>
            <button
              type="button"
              className="composer__send"
              aria-label="Отправить"
              title="Отправить"
              disabled={!canSend}
              onClick={send}
            >
              <ArrowUpRight size={18} />
            </button>
          </div>
        </section>

        <section className="pricing">
          <h2 className="section-title">Стоимость анализа</h2>
          <div className="card pricing__card">
            {tariffsError && <div className="form__error">{tariffsError}</div>}
            {tariffs?.length === 0 && <div className="pricing__empty">Нет доступных тарифов</div>}
            {tariffs?.map((t) => {
              const selected = t.id === tariffId;
              return (
                <div key={t.id} className={`plan ${selected ? 'is-selected' : ''}`}>
                  <div className="plan__info">
                    <div className="plan__title">{t.title}</div>
                    {t.description && <div className="plan__text">{t.description}</div>}
                  </div>
                  <div className="plan__price">{formatPrice(t.price_rub)}</div>
                  <button
                    type="button"
                    className={`btn btn--sm plan__btn ${selected ? 'btn--primary' : 'btn--ghost'}`}
                    aria-pressed={selected}
                    onClick={() => setTariffId(selected ? null : t.id)}
                    disabled={uploading}
                  >
                    {selected && <Check size={14} />}
                    {selected ? 'Выбрано' : 'Выбрать'}
                  </button>
                </div>
              );
            })}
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
    </>
  );
}
