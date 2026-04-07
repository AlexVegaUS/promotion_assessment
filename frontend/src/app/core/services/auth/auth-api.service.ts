import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface LoginResponse {
  token: string;
  user: { id: string; name: string; email: string; role: string };
}

/**
 * Handles authentication HTTP requests to the backend API.
 */
@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private http = inject(HttpClient);

  /**
   * Sends login credentials to the API.
   * @param email - User's email address
   * @param password - User's plain-text password
   * @returns Login response with JWT token and user data
   */
  login(email: string, password: string): Promise<LoginResponse> {
    return firstValueFrom(
      this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, { email, password }),
    );
  }
}
