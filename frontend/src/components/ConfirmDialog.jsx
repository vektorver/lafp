import { useEffect, useState } from 'react';

export default function ConfirmDialog({ title, text, confirmLabel = 'Удалить', onConfirm, onCancel }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !pending && onCancel();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [pending, onCancel]);

  async function confirm() {
    setPending(true);
    setError('');
    try {
      await onConfirm();
    } catch (err) {
      setError(err.message);
      setPending(false);
    }
  }

  return (
    <div className="dialog-backdrop" onMouseDown={() => !pending && onCancel()}>
      <div className="card dialog" role="alertdialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()}>
        <div className="dialog__title">{title}</div>
        <div className="dialog__text">{text}</div>
        {error && <div className="form__error">{error}</div>}
        <div className="dialog__actions">
          <button type="button" className="btn btn--outline" onClick={onCancel} disabled={pending}>
            Отмена
          </button>
          <button type="button" className="btn btn--danger" onClick={confirm} disabled={pending} autoFocus>
            {pending ? 'Удаление…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
