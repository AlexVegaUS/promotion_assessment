import { Injectable, signal } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../../environments/environment';

/**
 * Manages the WebSocket connection to the backend via Socket.IO.
 * Exposes a `raffleCompleted` signal that updates when the server
 * broadcasts a `raffle:completed` event.
 */
@Injectable({ providedIn: 'root' })
export class SocketService {
  private socket: Socket | null = null;

  /** Signal emitted when a raffle completes (received via WebSocket). */
  raffleCompleted = signal<unknown>(null);

  /** Establishes the WebSocket connection if not already connected. */
  connect() {
    if (this.socket?.connected) return;

    this.socket = io(environment.wsUrl, {
      transports: ['websocket'],
    });

    this.socket.on('raffle:completed', (data) => {
      this.raffleCompleted.set(data);
    });
  }

  /** Disconnects the WebSocket and cleans up the socket instance. */
  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }
}
