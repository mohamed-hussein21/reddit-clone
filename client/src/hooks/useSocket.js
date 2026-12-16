import { useContext } from 'react';
import { SocketContext } from '../context/SocketContext';

// The shared socket, or null when logged out / not connected yet
export function useSocket() {
  return useContext(SocketContext);
}
