import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface ParkingSpot {
  id: string;
  label: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Handles parking-spot-related HTTP requests to the backend API.
 */
@Injectable({ providedIn: 'root' })
export class ParkingSpotService {
  private http = inject(HttpClient);

  /** Fetches all parking spots. */
  getAll(): Promise<ParkingSpot[]> {
    return firstValueFrom(
      this.http.get<ParkingSpot[]>(`${environment.apiUrl}/parking-spots`),
    );
  }

  /** Creates a new parking spot. */
  create(label: string): Promise<any> {
    return firstValueFrom(
      this.http.post(`${environment.apiUrl}/parking-spots`, { label }),
    );
  }

  /** Updates a parking spot. */
  update(id: string, data: { label?: string; isActive?: boolean }): Promise<any> {
    return firstValueFrom(
      this.http.put(`${environment.apiUrl}/parking-spots/${id}`, data),
    );
  }

  /** Soft-deletes a parking spot. */
  delete(id: string): Promise<any> {
    return firstValueFrom(
      this.http.delete(`${environment.apiUrl}/parking-spots/${id}`),
    );
  }
}
