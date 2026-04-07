import { inject, Injectable, signal } from '@angular/core';
import { AuthService } from '../../../core/services/auth/auth.service';
import { DashboardService, DashboardStats } from '../../../core/services/dashboard/dashboard.service';

/**
 * Facade that encapsulates dashboard statistics state.
 * Delegates API aggregation to DashboardService.
 */
@Injectable({ providedIn: 'root' })
export class DashboardFacade {
  private dashboardService = inject(DashboardService);
  private authService = inject(AuthService);

  /** Dashboard statistics */
  stats = signal<DashboardStats>({
    totalResidents: 0,
    activeResidents: 0,
    totalSpots: 0,
    totalRaffles: 0,
  });
  /** Whether stats are being loaded */
  isLoading = signal(false);

  /** Proxy auth state for template role checks */
  isAdmin = this.authService.isAdmin;

  /**
   * Fetches dashboard statistics.
   * Admin users see resident and parking spot counts; all users see raffle count.
   */
  async loadStats() {
    this.isLoading.set(true);
    try {
      const result = await this.dashboardService.getStats(this.authService.isAdmin());
      this.stats.set(result);
    } catch {
      // Dashboard stats are non-critical
    } finally {
      this.isLoading.set(false);
    }
  }
}
