import { inject, Injectable } from '@angular/core';
import { RaffleService } from '../raffle/raffle.service';
import { ResidentService } from '../resident/resident.service';
import { ParkingSpotService } from '../parking-spot/parking-spot.service';

export interface DashboardStats {
  totalResidents: number;
  activeResidents: number;
  totalSpots: number;
  totalRaffles: number;
}

/**
 * Aggregates data from multiple API services to produce dashboard statistics.
 */
@Injectable({ providedIn: 'root' })
export class DashboardService {
  private raffleService = inject(RaffleService);
  private residentService = inject(ResidentService);
  private parkingSpotService = inject(ParkingSpotService);

  /**
   * Fetches dashboard stats. Admin users get full stats; residents get raffle count only.
   * @param isAdmin - Whether the current user has admin role
   */
  async getStats(isAdmin: boolean): Promise<DashboardStats> {
    const requests: Promise<any>[] = [
      this.raffleService.getHistory(1, 1),
    ];

    if (isAdmin) {
      requests.push(
        this.residentService.getAll(1, 1),
        this.parkingSpotService.getAll(),
      );
    }

    const results = await Promise.all(requests);
    const raffles = results[0];

    if (isAdmin) {
      const residents = results[1];
      const spots = results[2] as any[];
      return {
        totalResidents: residents.meta.total,
        activeResidents: residents.meta.activeTotal,
        totalSpots: spots.filter((s: any) => s.isActive).length,
        totalRaffles: raffles.meta.total,
      };
    }

    return {
      totalResidents: 0,
      activeResidents: 0,
      totalSpots: 0,
      totalRaffles: raffles.meta.total,
    };
  }
}
