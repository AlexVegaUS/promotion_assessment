import { AuditLogRepository } from '../repositories/audit-log.repository';
import { parsePagination, buildPaginatedResponse } from '../utils/pagination';
import { PaginationQuery } from '../types';

/**
 * Provides read access to the audit log, which tracks all
 * data mutations performed across the system.
 */
export class AuditLogService {
  constructor(private auditRepo = new AuditLogRepository()) {}

  /**
   * Retrieves a paginated list of audit log entries, newest first.
   * @param query - Pagination parameters (page, limit)
   * @returns Paginated audit log entries with associated user information
   */
  async getAll(query: PaginationQuery) {
    const { page, limit, skip } = parsePagination(query);
    const { data, total } = await this.auditRepo.findAll(skip, limit);
    return buildPaginatedResponse(data, total, page, limit);
  }
}
