import { UserRepository } from '../repositories/user.repository';
import { ParkingSpotRepository } from '../repositories/parking-spot.repository';
import { RaffleRepository } from '../repositories/raffle.repository';
import { AuditLogRepository } from '../repositories/audit-log.repository';
import { ValidationError } from '../utils/errors';
import { parsePagination, buildPaginatedResponse } from '../utils/pagination';
import { PaginationQuery } from '../types';

/**
 * Manages the raffle lifecycle: executing weighted draws, retrieving history,
 * and updating the automatic scheduling configuration.
 */
export class RaffleService {
  /** Prevents concurrent raffle execution */
  private isRunning = false;

  constructor(
    private userRepo = new UserRepository(),
    private spotRepo = new ParkingSpotRepository(),
    private raffleRepo = new RaffleRepository(),
    private auditRepo = new AuditLogRepository()
  ) {}

  /**
   * Executes a raffle draw assigning parking spots to active residents.
   *
   * Uses a weighted random algorithm that gives 3x priority to residents
   * who did not win in the previous session, promoting fairness over time.
   * After assignment, the next scheduled run is pushed 3 months forward.
   *
   * @param triggeredBy - Whether the raffle was triggered by an admin or the CRON system
   * @param adminId - ID of the admin who triggered it (undefined if SYSTEM)
   * @returns The created raffle session with all result details
   * @throws {ValidationError} If a raffle is already running, or no residents/spots are available
   */
  async run(triggeredBy: 'ADMIN' | 'SYSTEM', adminId?: string) {
    if (this.isRunning) {
      throw new ValidationError('A raffle is already in progress');
    }

    this.isRunning = true;

    try {
      const residents = await this.userRepo.findActiveResidents();
      const spots = await this.spotRepo.findActive();

      if (residents.length === 0) {
        throw new ValidationError('No active residents available for raffle');
      }
      if (spots.length === 0) {
        throw new ValidationError('No active parking spots available for raffle');
      }

      const lastSession = await this.raffleRepo.getLastSession();
      const previousWinnerIds = new Set(
        lastSession?.results.map((r) => r.userId) || []
      );

      const assignments = this.executeWeightedRaffle(residents, spots, previousWinnerIds);

      const session = await this.raffleRepo.createSession(triggeredBy);
      const results = assignments.map((a) => ({
        sessionId: session.id,
        userId: a.userId,
        parkingSpotId: a.parkingSpotId,
      }));

      await this.raffleRepo.createResults(results);

      // Update next scheduled run to 3 months from now
      const nextRun = new Date();
      nextRun.setMonth(nextRun.getMonth() + 3);
      await this.raffleRepo.upsertScheduleConfig(nextRun);

      const performedBy = adminId || 'SYSTEM';
      await this.auditRepo.create('RAFFLE_TRIGGERED', performedBy, {
        sessionId: session.id,
        triggeredBy,
        totalResidents: residents.length,
        totalSpots: spots.length,
        totalAssigned: assignments.length,
      });

      return this.raffleRepo.findSessionWithResults(session.id);
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Performs a weighted random selection of residents and assigns them to shuffled parking spots.
   *
   * Weighting strategy:
   * - Residents who won in the previous session receive a weight of 1
   * - All other residents receive a weight of 3
   *
   * The number of assignments is `min(residents.length, spots.length)`.
   *
   * @param residents - Active residents eligible for the raffle
   * @param spots - Active parking spots to be assigned
   * @param previousWinnerIds - User IDs that won in the last raffle session
   * @returns Array of `{ userId, parkingSpotId }` assignments
   */
  private executeWeightedRaffle(
    residents: { id: string; name: string }[],
    spots: { id: string; label: string }[],
    previousWinnerIds: Set<string>
  ) {
    const weighted = residents.map((r) => ({
      ...r,
      weight: previousWinnerIds.has(r.id) ? 1 : 3,
    }));

    const slotsToAssign = Math.min(weighted.length, spots.length);
    const selected: typeof weighted = [];
    const remaining = [...weighted];

    for (let i = 0; i < slotsToAssign; i++) {
      const totalWeight = remaining.reduce((sum, r) => sum + r.weight, 0);
      let random = Math.random() * totalWeight;

      let chosenIndex = 0;
      for (let j = 0; j < remaining.length; j++) {
        random -= remaining[j].weight;
        if (random <= 0) {
          chosenIndex = j;
          break;
        }
      }

      selected.push(remaining[chosenIndex]);
      remaining.splice(chosenIndex, 1);
    }

    // Shuffle spots for random assignment
    const shuffledSpots = [...spots].sort(() => Math.random() - 0.5);

    return selected.map((resident, index) => ({
      userId: resident.id,
      parkingSpotId: shuffledSpots[index].id,
    }));
  }

  /**
   * Retrieves paginated raffle session history.
   * @param query - Pagination parameters (page, limit)
   * @returns Paginated list of raffle sessions with their results
   */
  async getHistory(query: PaginationQuery) {
    const { page, limit, skip } = parsePagination(query);
    const { data, total } = await this.raffleRepo.findHistory(skip, limit);
    return buildPaginatedResponse(data, total, page, limit);
  }

  /**
   * Retrieves a specific raffle session by ID, including all results with user and spot details.
   * @param id - Raffle session ID
   * @returns The session with populated result relations, or null if not found
   */
  async getSessionById(id: string) {
    return this.raffleRepo.findSessionWithResults(id);
  }
}
