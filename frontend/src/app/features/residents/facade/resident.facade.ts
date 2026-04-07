import { inject, Injectable, signal } from '@angular/core';
import { ToastService } from '../../../shared/services/toast.service';
import { ResidentService, Resident } from '../../../core/services/resident/resident.service';

export type { Resident };

/**
 * Facade that encapsulates resident state and API communication.
 * Components consume this facade instead of calling services directly,
 * keeping UI components free of data-fetching logic.
 */
@Injectable({ providedIn: 'root' })
export class ResidentFacade {
  private residentService = inject(ResidentService);
  private toast = inject(ToastService);

  /** Current page of residents */
  residents = signal<Resident[]>([]);
  /** Whether a request is in progress */
  isLoading = signal(false);
  /** Last error message, or null */
  error = signal<string | null>(null);
  /** Pagination metadata for the current query */
  meta = signal({ total: 0, page: 1, limit: 10, totalPages: 0 });

  /**
   * Fetches a paginated list of residents from the API.
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   */
  async loadResidents(page = 1, limit = 10) {
    this.isLoading.set(true);
    this.error.set(null);
    try {
      const res = await this.residentService.getAll(page, limit);
      this.residents.set(res.data);
      this.meta.set(res.meta);
    } catch {
      this.error.set('Failed to load residents');
    } finally {
      this.isLoading.set(false);
    }
  }

  /**
   * Creates a new resident and reloads the current page.
   * @param data - Resident data (name, email, password)
   */
  async createResident(data: { name: string; email: string; password: string }) {
    this.isLoading.set(true);
    try {
      await this.residentService.create(data);
      this.toast.success('Resident created successfully');
      await this.loadResidents(this.meta().page);
    } catch {
      this.error.set('Failed to create resident');
    } finally {
      this.isLoading.set(false);
    }
  }

  /**
   * Updates a resident's details and reloads the current page.
   * @param id - Resident ID
   * @param data - Fields to update (name and/or email)
   */
  async updateResident(id: string, data: { name?: string; email?: string }) {
    this.isLoading.set(true);
    try {
      await this.residentService.update(id, data);
      this.toast.success('Resident updated successfully');
      await this.loadResidents(this.meta().page);
    } catch {
      this.error.set('Failed to update resident');
    } finally {
      this.isLoading.set(false);
    }
  }

  /**
   * Soft-deletes a resident and reloads the current page.
   * @param id - Resident ID
   */
  async deleteResident(id: string) {
    this.isLoading.set(true);
    try {
      await this.residentService.delete(id);
      this.toast.success('Resident removed successfully');
      await this.loadResidents(this.meta().page);
    } catch {
      this.error.set('Failed to delete resident');
    } finally {
      this.isLoading.set(false);
    }
  }
}
