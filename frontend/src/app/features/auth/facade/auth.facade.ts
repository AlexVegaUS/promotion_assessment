import { inject, Injectable, signal } from '@angular/core';
import { AuthService } from '../../../core/services/auth/auth.service';

/**
 * Facade that encapsulates authentication UI state and delegates to AuthService.
 * Components consume this facade instead of calling AuthService directly,
 * keeping login/logout logic separated from presentation.
 */
@Injectable({ providedIn: 'root' })
export class AuthFacade {
  private authService = inject(AuthService);

  /** Whether a login request is in progress */
  isLoading = signal(false);
  /** Last authentication error message, or null */
  error = signal<string | null>(null);

  /** Read-only access to auth state from AuthService */
  user = this.authService.user;
  isAuthenticated = this.authService.isAuthenticated;
  isAdmin = this.authService.isAdmin;

  /**
   * Authenticates the user with email and password.
   * @param email - User's email address
   * @param password - User's plain-text password
   */
  async login(email: string, password: string) {
    this.isLoading.set(true);
    this.error.set(null);
    try {
      await this.authService.login(email, password);
    } catch {
      this.error.set('Invalid email or password. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }

  /** Clears all auth state and navigates to the login page. */
  logout() {
    this.authService.logout();
  }
}
