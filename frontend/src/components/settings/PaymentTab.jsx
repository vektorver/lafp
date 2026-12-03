import { useState } from 'react';
import { CreditCard, Plus } from 'lucide-react';

const EMPTY = { number: '', expiry: '', cvc: '', holder: '' };

const digits = (value, max) => value.replace(/\D/g, '').slice(0, max);

function formatNumber(value) {
  return digits(value, 19).replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(value) {
  const d = digits(value, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

function brand(number) {
  const d = digits(number, 19);
  if (/^220[0-4]/.test(d)) return 'МИР';
  if (/^4/.test(d)) return 'VISA';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
  return '';
}

function luhn(number) {
  let sum = 0;
  [...number].reverse().forEach((ch, i) => {
    let n = Number(ch);
    if (i % 2) n = n * 2 > 9 ? n * 2 - 9 : n * 2;
    sum += n;
  });
  return sum % 10 === 0;
}

function validate({ number, expiry, cvc }) {
  const errors = {};
  const d = digits(number, 19);
  if (d.length < 16 || !luhn(d)) errors.number = 'Проверьте номер карты';

  const [mm, yy] = expiry.split('/').map(Number);
  const now = new Date();
  const expired = 2000 + yy < now.getFullYear()
    || (2000 + yy === now.getFullYear() && mm < now.getMonth() + 1);
  if (!(mm >= 1 && mm <= 12) || !(yy >= 0) || expiry.length !== 5 || expired) {
    errors.expiry = 'Неверный срок';
  }
  if (!/^\d{3}$/.test(cvc)) errors.cvc = '3 цифры';
  return errors;
}

function CardPreview({ number, expiry, holder }) {
  return (
    <div className="bank-card">
      <div className="bank-card__top">
        <CreditCard size={20} />
        <span className="bank-card__brand">{brand(number)}</span>
      </div>
      <div className="bank-card__number">{number || '•••• •••• •••• ••••'}</div>
      <div className="bank-card__bottom">
        <span>{holder.toUpperCase() || 'ИМЯ ВЛАДЕЛЬЦА'}</span>
        <span>{expiry || 'ММ/ГГ'}</span>
      </div>
    </div>
  );
}

function CardForm({ onCancel }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const change = (key, format) => (e) => {
    setValues((v) => ({ ...v, [key]: format(e.target.value) }));
    setErrors((err) => ({ ...err, [key]: undefined }));
  };

  function submit(e) {
    e.preventDefault();
    setErrors(validate(values));
  }

  return (
    <form className="card-form" onSubmit={submit} noValidate>
      <CardPreview {...values} />

      <div className="card-form__fields">
        <label className="card-form__field card-form__field--wide">
          <span className="settings__label">Номер карты</span>
          <input
            className="input"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="0000 0000 0000 0000"
            value={values.number}
            onChange={change('number', formatNumber)}
            aria-invalid={Boolean(errors.number)}
          />
          {errors.number && <span className="card-form__error">{errors.number}</span>}
        </label>
        <label className="card-form__field">
          <span className="settings__label">Срок действия</span>
          <input
            className="input"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="ММ/ГГ"
            value={values.expiry}
            onChange={change('expiry', formatExpiry)}
            aria-invalid={Boolean(errors.expiry)}
          />
          {errors.expiry && <span className="card-form__error">{errors.expiry}</span>}
        </label>
        <label className="card-form__field">
          <span className="settings__label">CVC</span>
          <input
            className="input"
            type="password"
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder="•••"
            value={values.cvc}
            onChange={change('cvc', (v) => digits(v, 3))}
            aria-invalid={Boolean(errors.cvc)}
          />
          {errors.cvc && <span className="card-form__error">{errors.cvc}</span>}
        </label>
        <label className="card-form__field card-form__field--wide">
          <span className="settings__label">Имя владельца</span>
          <input
            className="input"
            autoComplete="cc-name"
            placeholder="Как на карте"
            value={values.holder}
            onChange={change('holder', (v) => v.replace(/[^a-zA-Z\s-]/g, '').slice(0, 26))}
          />
        </label>
      </div>

      <div className="settings__row">
        <button type="button" className="btn btn--outline" onClick={onCancel}>
          Отмена
        </button>
        <button type="submit" className="btn btn--primary card-form__submit">
          Привязать карту
        </button>
      </div>
    </form>
  );
}

export default function PaymentTab() {
  const [adding, setAdding] = useState(false);

  return (
    <div className="settings__section">
      <div className="settings__label">Способ оплаты</div>
      {adding ? (
        <CardForm onCancel={() => setAdding(false)} />
      ) : (
        <div className="payment-empty">
          <span className="payment-empty__icon">
            <CreditCard size={18} />
          </span>
          <div className="payment-empty__info">
            <div className="payment-empty__title">Карта не привязана</div>
            <div className="settings__hint">Привязанная карта используется для оплаты анализов по тарифам</div>
          </div>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setAdding(true)}>
            <Plus size={14} />
            Привязать
          </button>
        </div>
      )}
    </div>
  );
}
