import { Server as HttpServer } from 'http';
import { Server as SocketServer } from 'socket.io';

let io: SocketServer;

/**
 * Initializes the Socket.IO server on the given HTTP server instance.
 * Configures CORS to match the frontend URL from the environment.
 * @param httpServer - The Node.js HTTP server to attach WebSockets to
 * @returns The initialized Socket.IO server instance
 */
export function initSocket(httpServer: HttpServer) {
  io = new SocketServer(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:4200',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`[WS] Client connected: ${socket.id}`);

    socket.on('disconnect', () => {
      console.log(`[WS] Client disconnected: ${socket.id}`);
    });
  });

  console.log('[WS] WebSocket server initialized');
  return io;
}

/**
 * Returns the initialized Socket.IO server instance.
 * @throws {Error} If called before `initSocket()`
 */
export function getIO(): SocketServer {
  if (!io) throw new Error('Socket.IO not initialized');
  return io;
}

/**
 * Broadcasts a raffle result to all connected WebSocket clients.
 * Emits on the `raffle:completed` event channel.
 * @param data - The raffle session data to broadcast
 */
export function emitRaffleResult(data: unknown) {
  if (io) {
    io.emit('raffle:completed', data);
  }
}
