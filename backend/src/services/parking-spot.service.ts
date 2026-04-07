import { ParkingSpotRepository } from '../repositories/parking-spot.repository';
import { AuditLogRepository } from '../repositories/audit-log.repository';
import { NotFoundError, ConflictError } from '../utils/errors';

/**
 * Manages parking spot CRUD operations with soft-delete semantics.
 * Supports reactivation of previously deleted spots when re-created with the same label.
 * All mutations are recorded in the audit log.
 */
export class ParkingSpotService {
  constructor(
    private spotRepo = new ParkingSpotRepository(),
    private auditRepo = new AuditLogRepository()
  ) {}

  /**
   * Retrieves all parking spots (active and inactive), ordered by label.
   * @returns Array of all parking spots
   */
  async getAll() {
    return this.spotRepo.findAll();
  }

  /**
   * Creates a new parking spot or reactivates an existing inactive one with the same label.
   * @param label - Spot label (e.g., "A1", "B2") — must be unique among active spots
   * @param adminId - ID of the admin performing the action (for audit trail)
   * @returns The created or reactivated parking spot
   * @throws {ConflictError} If an active spot with the same label already exists
   */
  async create(label: string, adminId: string) {
    const existing = await this.spotRepo.findByLabel(label);

    if (existing && existing.isActive) {
      throw new ConflictError('Parking spot label already exists');
    }

    if (existing && !existing.isActive) {
      const reactivated = await this.spotRepo.update(existing.id, { isActive: true });
      await this.auditRepo.create('PARKING_SPOT_REACTIVATED', adminId, {
        spotId: existing.id,
        label,
      });
      return reactivated;
    }

    const spot = await this.spotRepo.create({ label });

    await this.auditRepo.create('PARKING_SPOT_CREATED', adminId, {
      spotId: spot.id,
      label,
    });

    return spot;
  }

  /**
   * Updates an active parking spot's label or active status.
   * @param id - Parking spot ID
   * @param data - Fields to update
   * @param adminId - ID of the admin performing the action (for audit trail)
   * @returns The updated parking spot
   * @throws {NotFoundError} If the parking spot does not exist
   * @throws {ConflictError} If the spot is inactive or the new label is taken
   */
  async update(id: string, data: { label?: string; isActive?: boolean }, adminId: string) {
    const spot = await this.spotRepo.findById(id);
    if (!spot) throw new NotFoundError('Parking spot');
    if (!spot.isActive) throw new ConflictError('Cannot update an inactive parking spot');

    if (data.label && data.label !== spot.label) {
      const existing = await this.spotRepo.findByLabel(data.label);
      if (existing) throw new ConflictError('Parking spot label already exists');
    }

    const updated = await this.spotRepo.update(id, data);

    await this.auditRepo.create('PARKING_SPOT_UPDATED', adminId, {
      spotId: id,
      changes: data,
    });

    return updated;
  }

  /**
   * Soft-deletes a parking spot by setting `isActive` to false.
   * The spot's historical raffle data is preserved.
   * @param id - Parking spot ID
   * @param adminId - ID of the admin performing the action (for audit trail)
   * @throws {NotFoundError} If the parking spot does not exist
   * @throws {ConflictError} If the spot is already inactive
   */
  async delete(id: string, adminId: string) {
    const spot = await this.spotRepo.findById(id);
    if (!spot) throw new NotFoundError('Parking spot');
    if (!spot.isActive) throw new ConflictError('Parking spot is already inactive');

    await this.spotRepo.softDelete(id);

    await this.auditRepo.create('PARKING_SPOT_DELETED', adminId, { spotId: id });
  }
}
