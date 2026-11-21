import { useRef, useState } from 'react';
import { Paperclip, X } from 'lucide-react';
import FileBadge from './FileBadge.jsx';
import { ACCEPTED_EXT, validateFile } from '../utils/format.js';

// Выбор файла; отправка — отдельной кнопкой
export default function FileDrop({ file, onFile, onClear, pending, error }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState('');

  function handle(next) {
    if (!next || pending) return;
    const message = validateFile(next);
    setLocalError(message);
    if (!message) onFile(next);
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

      {file ? (
        <div className="drop__file">
          <FileBadge file={{ original_name: file.name, size: file.size }} />
          <button
            type="button"
            className="icon-btn icon-btn--plain"
            aria-label="Убрать файл"
            title="Убрать файл"
            onClick={onClear}
            disabled={pending}
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="btn btn--primary drop__btn"
          onClick={() => inputRef.current?.click()}
          disabled={pending}
        >
          <Paperclip size={16} />
          Прикрепите файл контракта
        </button>
      )}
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
