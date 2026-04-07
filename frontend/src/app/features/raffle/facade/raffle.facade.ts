import { inject, Injectable, signal } from '@angular/core';
import { ToastService } from '../../../shared/services/toast.service';
import { RaffleService, RaffleSession } from '../../../core/services/raffle/raffle.service';
import { ParkingSpotService, ParkingSpot } from '../../../core/services/parking-spot/parking-spot.service';

export type { RaffleSession, ParkingSpot };

export interface RaffleResult {
  id: string;
  user: { id: string; name: string; email: string };
  parkingSpot: { id: string; label: string };
}

/**
 * Facade that encapsulates raffle and parking spot state and API communication.
 * Caches parking spots to avoid redundant API calls across page navigations.
 */
@Injectable({ providedIn: 'root' })
export class RaffleFacade {
  private raffleService = inject(RaffleService);
  private parkingSpotService = inject(ParkingSpotService);
  private toast = inject(ToastService);

  /** The most recently executed or viewed raffle session */
  currentSession = signal<RaffleSession | null>(null);
  /** Paginated list of raffle sessions */
  history = signal<RaffleSession[]>([]);
  /** All parking spots (active and inactive) */
  parkingSpots = signal<ParkingSpot[]>([]);
  /** Whether a data-loading request is in progress */
  isLoading = signal(false);
  /** Whether a raffle execution is in progress */
  isRunning = signal(false);
  /** Last error message, or null */
  error = signal<string | null>(null);
  /** Pagination metadata for raffle history */
  historyMeta = signal({ total: 0, page: 1, limit: 10, totalPages: 0 });
  /** Tracks whether parking spots have been loaded at least once */
  private spotsLoaded = false;

  /**
   * Triggers a raffle execution on the backend.
   * @returns The created raffle session with results, or null on failure
   */
  async runRaffle() {
    this.isRunning.set(true);
    this.error.set(null);
    try {
      const session = await this.raffleService.run();
      this.currentSession.set(session);
      this.toast.success('Raffle completed successfully!');
      return session;
    } catch {
      this.error.set('Failed to run raffle');
      return null;
    } finally {
      this.isRunning.set(false);
    }
  }

  /**
   * Fetches paginated raffle session history.
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   */
  async loadHistory(page = 1, limit = 10) {
    this.isLoading.set(true);
    try {
      const res = await this.raffleService.getHistory(page, limit);
      this.history.set(res.data);
      this.historyMeta.set(res.meta);
    } catch {
      this.error.set('Failed to load raffle history');
    } finally {
      this.isLoading.set(false);
    }
  }

  /**
   * Fetches a specific raffle session by ID with full result details.
   * @param id - Raffle session ID
   */
  async loadSession(id: string) {
    this.isLoading.set(true);
    try {
      const session = await this.raffleService.getSession(id);
      this.currentSession.set(session);
    } catch {
      this.error.set('Failed to load session');
    } finally {
      this.isLoading.set(false);
    }
  }

  /**
   * Fetches all parking spots. Skips the API call if data is already cached
   * unless `force` is true.
   * @param force - Bypass the cache and fetch fresh data (default: false)
   */
  async loadParkingSpots(force = false) {
    if (this.spotsLoaded && !force) return;
    try {
      const spots = await this.parkingSpotService.getAll();
      this.parkingSpots.set(spots);
      this.spotsLoaded = true;
    } catch {
      this.error.set('Failed to load parking spots');
    }
  }

  /**
   * Creates a new parking spot and force-reloads the spot list.
   * @param label - Spot label (e.g., "A1")
   */
  async createParkingSpot(label: string) {
    try {
      await this.parkingSpotService.create(label);
      this.toast.success('Parking spot created');
      await this.loadParkingSpots(true);
    } catch {
      this.error.set('Failed to create parking spot');
    }
  }

  /**
   * Updates a parking spot and force-reloads the spot list.
   * @param id - Parking spot ID
   * @param data - Fields to update (label and/or isActive)
   */
  async updateParkingSpot(id: string, data: { label?: string; isActive?: boolean }) {
    try {
      await this.parkingSpotService.update(id, data);
      this.toast.success('Parking spot updated');
      await this.loadParkingSpots(true);
    } catch {
      this.error.set('Failed to update parking spot');
    }
  }

  /**
   * Soft-deletes a parking spot and force-reloads the spot list.
   * @param id - Parking spot ID
   */
  async deleteParkingSpot(id: string) {
    try {
      await this.parkingSpotService.delete(id);
      this.toast.success('Parking spot removed');
      await this.loadParkingSpots(true);
    } catch {
      this.error.set('Failed to delete parking spot');
    }
  }
}
