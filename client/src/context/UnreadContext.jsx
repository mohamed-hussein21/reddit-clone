import { createContext, useCallback, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import { getUnreadCount } from '../api/chat.api';

export const UnreadContext = createContext(null);

// Total unread chat messages, shared by the LeftSidebar badge and the Chat page
export function UnreadProvider({ children }) {
  const { user } = useAuth();
  const socket = useSocket();
  const [count, setCount] = useState(0);

  const userId = user?._id;

  // Ask the server for the real number
  const refresh = useCallback(() => {
    if (!userId) return;
    getUnreadCount()
      .then(setCount)
      .catch(() => {});
  }, [userId]);

  // On login (and reset on logout)
  useEffect(() => {
    if (!userId) {
      setCount(0);
      return;
    }
    refresh();
  }, [userId, refresh]);

  useEffect(() => {
    if (!socket) return;

    // A message from someone else: one more unread.
    // If its conversation is open, ChatWindow marks it read and calls refresh().
    function handleNew(message) {
      if (String(message.sender) !== String(userId)) {
        setCount((c) => c + 1);
      }
    }

    // I read a conversation (maybe in another tab): get the new number
    function handleRead({ readerId }) {
      if (String(readerId) === String(userId)) refresh();
    }

    socket.on('message:new', handleNew);
    socket.on('conversation:read', handleRead);

    return () => {
      socket.off('message:new', handleNew);
      socket.off('conversation:read', handleRead);
    };
  }, [socket, userId, refresh]);

  return <UnreadContext.Provider value={{ count, refresh }}>{children}</UnreadContext.Provider>;
}
