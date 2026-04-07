import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

/**
 * Signal-based toast notification service.
 * Manages a queue of toast messages that auto-dismiss after a configurable duration.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  /** Reactive list of active toasts, consumed by the ToastComponent. */
  toasts = signal<Toast[]>([]);

  /** Shows a success toast (green). */
  success(message: string) {
    this.show(message, 'success');
  }

  /** Shows an error toast (red). */
  error(message: string) {
    this.show(message, 'error');
  }

  /** Shows an informational toast (blue). */
  info(message: string) {
    this.show(message, 'info');
  }

  /** Shows a warning toast (yellow). */
  warning(message: string) {
    this.show(message, 'warning');
  }

  /**
   * Creates and queues a toast notification.
   * @param message - Text to display
   * @param type - Visual style variant
   * @param duration - Auto-dismiss delay in milliseconds (default: 4000)
   */
  private show(message: string, type: Toast['type'], duration = 4000) {
    const id = crypto.randomUUID();
    const toast: Toast = { id, message, type, duration };

    this.toasts.update((t) => [...t, toast]);

    setTimeout(() => this.dismiss(id), duration);
  }

  /** Removes a toast by ID (used for auto-dismiss and manual close). */
  dismiss(id: string) {
    this.toasts.update((t) => t.filter((toast) => toast.id !== id));
  }
}
