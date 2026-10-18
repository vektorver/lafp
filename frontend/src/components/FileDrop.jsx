import { useRef, useState } from 'react';
import { Paperclip } from 'lucide-react';
import { ACCEPTED_EXT, validateFile } from '../utils/format.js';

export default function FileDrop({ onFile, pending, error }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState('');

  function handle(file) {
    if (!file || pending) return;
    const message = validateFile(file);
    setLocalError(message);
    if (!message) onFile(file);
  }

  function onDrop(e) {
    e.preventDefault();
    setDragOver(false);
    handle(e.dataTransfer.files[0]);
  }

  return (
    <div
      className={`drop ${dragOver ? 'is-over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
    >
      <span className="drop__icon">
        <Paperclip size={20} />
      </span>
      <div className="drop__title">Прикрепите файл контракта</div>
      <div className="drop__text">
        Загрузите PDF или DOCX файл, и мы проведём полный анализ всех условий контракта
      </div>

      <button
        type="button"
        className="btn btn--primary drop__btn"
        onClick={() => inputRef.current?.click()}
        disabled={pending}
      >
        <Paperclip size={16} />
        {pending ? 'Загрузка…' : 'Прикрепите файл контракта'}
      </button>
      <div className="drop__hint">PDF, DOCX · до 25 МБ</div>

      {(localError || error) && <div className="form__error drop__error">{localError || error}</div>}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXT.join(',')}
        hidden
        onChange={(e) => {
          handle(e.target.files[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}
