import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [shelves, setShelves] = useState([]);

  useEffect(() => {
    // Connect to backend server on port 5000
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('new_alert', (alert) => {
      setAlerts(prev => [alert, ...prev]);
    });

    newSocket.on('shelf_updated', (shelf) => {
      setShelves(prev => prev.map(s => s.shelf_id === shelf.shelf_id ? shelf : s));
    });

    return () => newSocket.close();
  }, []);

  return (
    <SocketContext.Provider value={{ socket, alerts, setAlerts, shelves, setShelves }}>
      {children}
    </SocketContext.Provider>
  );
};
