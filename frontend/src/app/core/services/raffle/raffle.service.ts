import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface RaffleResult {
  id: string;
  user: { id: string; name: string; email: string };
  parkingSpot: { id: string; label: string };
}

export interface RaffleSession {
  id: string;
  triggeredBy: string;
  createdAt: string;
  results: RaffleResult[];
}

interface PaginatedResponse {
  data: RaffleSession[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

/**
 * Handles raffle-related HTTP requests to the backend API.
 */
@Injectable({ providedIn: 'root' })
export class RaffleService {
  private http = inject(HttpClient);

  /** Triggers a raffle execution. */
  run(): Promise<RaffleSession> {
    return firstValueFrom(
      this.http.post<RaffleSession>(`${environment.apiUrl}/raffle/run`, {}),
    );
  }

  /** Fetches paginated raffle history. */
  getHistory(page = 1, limit = 10): Promise<PaginatedResponse> {
    return firstValueFrom(
      this.http.get<PaginatedResponse>(
        `${environment.apiUrl}/raffle/history?page=${page}&limit=${limit}`,
      ),
    );
  }

  /** Fetches a single raffle session by ID. */
  getSession(id: string): Promise<RaffleSession> {
    return firstValueFrom(
      this.http.get<RaffleSession>(`${environment.apiUrl}/raffle/history/${id}`),
    );
  }
}
