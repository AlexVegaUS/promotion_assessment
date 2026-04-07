import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface Resident {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface PaginatedResponse {
  data: Resident[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

/**
 * Handles resident-related HTTP requests to the backend API.
 */
@Injectable({ providedIn: 'root' })
export class ResidentService {
  private http = inject(HttpClient);

  /** Fetches a paginated list of residents. */
  getAll(page = 1, limit = 10): Promise<PaginatedResponse> {
    return firstValueFrom(
      this.http.get<PaginatedResponse>(
        `${environment.apiUrl}/residents?page=${page}&limit=${limit}`,
      ),
    );
  }

  /** Creates a new resident. */
  create(data: { name: string; email: string; password: string }): Promise<any> {
    return firstValueFrom(
      this.http.post(`${environment.apiUrl}/residents`, data),
    );
  }

  /** Updates a resident's details. */
  update(id: string, data: { name?: string; email?: string }): Promise<any> {
    return firstValueFrom(
      this.http.put(`${environment.apiUrl}/residents/${id}`, data),
    );
  }

  /** Soft-deletes a resident. */
  delete(id: string): Promise<any> {
    return firstValueFrom(
      this.http.delete(`${environment.apiUrl}/residents/${id}`),
    );
  }
}
