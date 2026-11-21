import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { chatsApi } from '../api/chats.js';

const ChatsContext = createContext(null);

export function ChatsProvider({ children }) {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(() => {
    setError('');
    return chatsApi
      .list()
      .then(({ chats }) => setChats(chats))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const upload = useCallback(async (file, tariffId) => {
    const { chat } = await chatsApi.upload(file, tariffId);
    setChats((list) => [chat, ...list]);
    return chat;
  }, []);

  const remove = useCallback(async (id) => {
    await chatsApi.remove(id);
    setChats((list) => list.filter((c) => c.id !== id));
  }, []);

  const value = useMemo(
    () => ({ chats, loading, error, reload, upload, remove }),
    [chats, loading, error, reload, upload, remove],
  );

  return <ChatsContext.Provider value={value}>{children}</ChatsContext.Provider>;
}

export function useChats() {
  return useContext(ChatsContext);
}
