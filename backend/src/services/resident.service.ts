import bcrypt from 'bcryptjs';
import { UserRepository } from '../repositories/user.repository';
import { AuditLogRepository } from '../repositories/audit-log.repository';
import { NotFoundError, ConflictError } from '../utils/errors';
import { parsePagination, buildPaginatedResponse } from '../utils/pagination';
import { PaginationQuery } from '../types';

/**
 * Manages resident CRUD operations with soft-delete semantics.
 * Supports reactivation of previously deleted residents when re-created with the same email.
 * All mutations are recorded in the audit log.
 */
export class ResidentService {
  constructor(
    private userRepo = new UserRepository(),
    private auditRepo = new AuditLogRepository()
  ) {}

  /**
   * Retrieves a paginated list of all residents (active and inactive).
   * @param query - Pagination parameters (page, limit)
   * @returns Paginated response including an `activeTotal` count in meta
   */
  async getAll(query: PaginationQuery) {
    const { page, limit, skip } = parsePagination(query);
    const { data, total, activeTotal } = await this.userRepo.findAll(skip, limit);
    const response = buildPaginatedResponse(data, total, page, limit);
    return { ...response, meta: { ...response.meta, activeTotal } };
  }

  /**
   * Creates a new resident or reactivates an existing inactive one with the same email.
   * Passwords are hashed with bcrypt (12 salt rounds) before storage.
   *
   * @param name - Resident's full name
   * @param email - Email address (used as unique identifier)
   * @param password - Plain-text password
   * @param adminId - ID of the admin performing the action (for audit trail)
   * @returns The created or reactivated resident (without password)
   * @throws {ConflictError} If an active resident with the same email already exists
   */
  async create(name: string, email: string, password: string, adminId: string) {
    const existing = await this.userRepo.findByEmail(email);

    if (existing && existing.isActive) {
      throw new ConflictError('Email already registered');
    }

    if (existing && !existing.isActive) {
      const hashedPassword = await bcrypt.hash(password, 12);
      const reactivated = await this.userRepo.update(existing.id, {
        name,
        password: hashedPassword,
        isActive: true,
      });
      await this.auditRepo.create('RESIDENT_REACTIVATED', adminId, {
        residentId: existing.id,
        email,
      });
      return reactivated;
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const resident = await this.userRepo.create({
      name,
      email,
      password: hashedPassword,
      role: 'RESIDENT',
    });

    await this.auditRepo.create('RESIDENT_CREATED', adminId, {
      residentId: resident.id,
      email,
    });

    return resident;
  }

  /**
   * Updates an active resident's name and/or email.
   * @param id - Resident ID
   * @param data - Fields to update
   * @param adminId - ID of the admin performing the action (for audit trail)
   * @returns The updated resident
   * @throws {NotFoundError} If the resident does not exist
   * @throws {ConflictError} If the resident is inactive or the new email is taken
   */
  async update(id: string, data: { name?: string; email?: string }, adminId: string) {
    const user = await this.userRepo.findById(id);
    if (!user) throw new NotFoundError('Resident');
    if (!user.isActive) throw new ConflictError('Cannot update an inactive resident');

    if (data.email && data.email !== user.email) {
      const existing = await this.userRepo.findByEmail(data.email);
      if (existing) throw new ConflictError('Email already registered');
    }

    const updated = await this.userRepo.update(id, data);

    await this.auditRepo.create('RESIDENT_UPDATED', adminId, { residentId: id, changes: data });

    return updated;
  }

  /**
   * Soft-deletes a resident by setting `isActive` to false.
   * The resident's historical raffle data is preserved.
   * @param id - Resident ID
   * @param adminId - ID of the admin performing the action (for audit trail)
   * @throws {NotFoundError} If the resident does not exist
   * @throws {ConflictError} If the resident is already inactive
   */
  async delete(id: string, adminId: string) {
    const user = await this.userRepo.findById(id);
    if (!user) throw new NotFoundError('Resident');
    if (!user.isActive) throw new ConflictError('Resident is already inactive');

    await this.userRepo.softDelete(id);

    await this.auditRepo.create('RESIDENT_DELETED', adminId, { residentId: id });
  }
}
