import { useContext } from 'react';
import { UnreadContext } from '../context/UnreadContext';

// { count, refresh } — total unread chat messages
export function useUnread() {
  return useContext(UnreadContext);
}
