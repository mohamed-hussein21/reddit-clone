import { createContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../hooks/useAuth';

export const SocketContext = createContext(null);

// VITE_SOCKET_URL, or the API url without "/api"
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || (import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '');

// One socket connection for the whole app, open only while a user is logged in
export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);

  const userId = user?._id;

  useEffect(() => {
    if (!userId) return;

    const newSocket = io(SOCKET_URL, {
      auth: { token: localStorage.getItem('token') },
    });

    setSocket(newSocket);

    // Logout, a different user, or StrictMode's test unmount: close this connection
    return () => {
      newSocket.disconnect();
      setSocket(null);
    };
  }, [userId]);

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
}
