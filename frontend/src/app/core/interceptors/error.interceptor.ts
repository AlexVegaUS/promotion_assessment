import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth/auth.service';
import { ToastService } from '../../shared/services/toast.service';

/**
 * HTTP interceptor that catches API errors and displays user-friendly toast messages.
 *
 * Handling by status code:
 * - **401** — Logs the user out and shows "Session expired"
 * - **403** — Shows a permission denied message
 * - **429** — Shows a rate-limit message
 * - **Other** — Shows the server error message or a generic fallback
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const toastService = inject(ToastService);

  return next(req).pipe(
    catchError((error) => {
      if (error.status === 401) {
        authService.logout();
        toastService.error('Session expired. Please log in again.');
      } else if (error.status === 403) {
        toastService.error('You do not have permission to perform this action.');
      } else if (error.status === 429) {
        toastService.error('Too many requests. Please try again later.');
      } else if (error.error?.error) {
        toastService.error(error.error.error);
      } else {
        toastService.error('An unexpected error occurred.');
      }

      return throwError(() => error);
    })
  );
};
