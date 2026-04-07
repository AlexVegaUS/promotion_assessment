import { inject, Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { AuthApiService } from './auth-api.service';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

/**
 * Manages user authentication state using Angular signals.
 * Persists the JWT token and user object in localStorage across sessions.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private authApi = inject(AuthApiService);
  private router = inject(Router);

  private currentUser = signal<User | null>(null);
  private token = signal<string | null>(null);

  /** Read-only signal exposing the current user */
  user = this.currentUser.asReadonly();
  /** Whether the user has a valid token */
  isAuthenticated = computed(() => !!this.token());
  /** Whether the current user has the ADMIN role */
  isAdmin = computed(() => this.currentUser()?.role === 'ADMIN');

  constructor() {
    this.loadFromStorage();
  }

  /**
   * Restores authentication state from localStorage on app startup.
   */
  private loadFromStorage() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      this.token.set(token);
      this.currentUser.set(JSON.parse(user));
    }
  }

  /** Returns the current JWT token, or null if not authenticated. */
  getToken(): string | null {
    return this.token();
  }

  /**
   * Authenticates the user against the backend API.
   * On success, stores the token and user in both signals and localStorage,
   * then navigates to the dashboard.
   * @param email - User's email address
   * @param password - User's plain-text password
   */
  async login(email: string, password: string): Promise<void> {
    const response = await this.authApi.login(email, password);

    if (response) {
      this.token.set(response.token);
      this.currentUser.set(response.user);
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      this.router.navigate(['/dashboard']);
    }
  }

  /** Clears all auth state and navigates to the login page. */
  logout() {
    this.token.set(null);
    this.currentUser.set(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}
