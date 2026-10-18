import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Trash2 } from 'lucide-react';
import { chatsApi } from '../api/chats.js';
import { useChats } from '../context/ChatsContext.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import FileBadge from '../components/FileBadge.jsx';
import Topbar from '../components/Topbar.jsx';
import { formatDateTime } from '../utils/format.js';

export default function ChatPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { remove } = useChats();
  const [chat, setChat] = useState(null);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setChat(null);
    setError('');
    chatsApi
      .get(id)
      .then(({ chat }) => setChat(chat))
      .catch((err) => setError(err.message));
  }, [id]);

  async function confirmRemove() {
    await remove(id);
    navigate('/', { replace: true });
  }

  return (
    <>
      <Topbar title={chat?.title}>
        {chat && (
          <button
            type="button"
            className="icon-btn icon-btn--plain icon-btn--danger"
            aria-label="Удалить чат"
            title="Удалить чат"
            onClick={() => setConfirming(true)}
          >
            <Trash2 size={16} />
          </button>
        )}
      </Topbar>

      <main className="chat">
        {error && <div className="form__error chat__error">{error}</div>}

        {chat && (
          <div className="chat__thread">
            <div className="chat__date">{formatDateTime(chat.created_at)}</div>
            {chat.files.length > 0 ? (
              chat.files.map((file) => (
                <div key={file.id} className="message message--user">
                  <FileBadge file={file} />
                  <div className="message__status">
                    <CheckCircle2 size={13} />
                    Файл загружен
                  </div>
                </div>
              ))
            ) : (
              <div className="chat__empty">Файл был удалён администратором</div>
            )}
          </div>
        )}
      </main>

      {confirming && (
        <ConfirmDialog
          title="Удалить чат?"
          text="Чат и загруженный файл будут удалены без возможности восстановления."
          onConfirm={confirmRemove}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  );
}
