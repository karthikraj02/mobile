import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { useApp } from '../context/AppContext';

export function useSocketInit() {
  const { API, setSocket, pushMsg, setTransfers, setUnread } = useApp();

  useEffect(() => {
    if (!API) return;
    const s = io(API, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 20,
      reconnectionDelay: 2000,
    });

    s.on('connect',    () => console.log('Socket connected'));
    s.on('disconnect', () => console.log('Socket disconnected'));

    s.on('messageReceived', m => {
      pushMsg(m.from, { ...m, direction: 'received' });
      setUnread(u => ({ ...u, [m.from]: (u[m.from] || 0) + 1 }));
    });

    s.on('messageSent', m => {
      pushMsg(m.to, { ...m, direction: 'sent' });
    });

    s.on('fileReceived', r => {
      setTransfers(p => [r, ...p]);
      pushMsg(r.from, {
        id: r.id, from: r.from, fromName: r.fromName,
        type: 'file', fileName: r.fileName,
        url: `${API}${r.url}`,
        direction: 'received', timestamp: r.timestamp,
      });
      setUnread(u => ({ ...u, [r.from]: (u[r.from] || 0) + 1 }));
    });

    s.on('fileSent',           r  => setTransfers(p => [r, ...p]));
    s.on('transferProgress',   ev =>
      setTransfers(p => p.map(t =>
        t.id === ev.transferId ? { ...t, progress: ev.percent } : t
      ))
    );

    setSocket(s);
    return () => { s.disconnect(); setSocket(null); };
  }, [API]);
}
