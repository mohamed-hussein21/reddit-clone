import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { verifyToken } from '../utils/jwt.js';
import User from '../models/User.js';

let io;

export function initSocket(server) {
  io = new Server(server, { cors: { origin: env.clientUrl, credentials: true } });

  // Runs once per connection, before 'connection' (like `protect` for HTTP).
  // The client sends its JWT in socket.handshake.auth.token.
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required'));

      const data = verifyToken(token);
      const user = await User.findById(data.userId).select('_id username');
      if (!user) return next(new Error('Authentication required'));

      socket.user = user;
      next();
    } catch {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    // A personal room: every tab of this user joins it,
    // so a message sent to "user:<id>" reaches all of them.
    socket.join(`user:${socket.user._id}`);
  });

  return io;
}

export const getIO = () => io;
