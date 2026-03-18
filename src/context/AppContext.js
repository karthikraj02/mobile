import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [serverIp,  setServerIp]  = useState('');
  const [self,      setSelf]      = useState(null);
  const [peers,     setPeers]     = useState([]);
  const [msgs,      setMsgs]      = useState({});   // { peerIp: [...] }
  const [transfers, setTransfers] = useState([]);
  const [unread,    setUnread]    = useState({});
  const [socket,    setSocket]    = useState(null);

  // Load saved server IP on startup
  useEffect(() => {
    AsyncStorage.getItem('serverIp').then(ip => { if (ip) setServerIp(ip); });
  }, []);

  const saveServer = async ip => {
    const clean = ip.trim();
    setServerIp(clean);
    await AsyncStorage.setItem('serverIp', clean);
  };

  const pushMsg = useCallback((peerIp, msg) => {
    setMsgs(p => ({ ...p, [peerIp]: [...(p[peerIp] || []), msg] }));
  }, []);

  const clearUnread = useCallback(ip => {
    setUnread(u => { const n = { ...u }; delete n[ip]; return n; });
  }, []);

  const totalUnread = Object.values(unread).reduce((a, b) => a + b, 0);

  const API  = serverIp ? `http://${serverIp}:5000` : '';
  const DISC = serverIp ? `http://${serverIp}:5001` : '';

  return (
    <Ctx.Provider value={{
      serverIp, saveServer, self, setSelf,
      peers, setPeers, msgs, setMsgs, pushMsg,
      transfers, setTransfers,
      unread, setUnread, clearUnread, totalUnread,
      socket, setSocket,
      API, DISC,
    }}>
      {children}
    </Ctx.Provider>
  );
}
