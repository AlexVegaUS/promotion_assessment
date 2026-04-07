import { PaginationQuery, PaginatedResponse } from '../types';

/**
 * Parses and normalizes pagination query parameters.
 * @param query - Raw query parameters from the request
 * @returns Normalized `page` (min 1), `limit` (1–100, default 10), and computed `skip` offset
 */
export function parsePagination(query: PaginationQuery) {
  const page = Math.max(1, parseInt(query.page || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(query.limit || '10', 10)));
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

/**
 * Wraps a data array into a standardized paginated response envelope.
 * @param data - Array of items for the current page
 * @param total - Total count of items across all pages
 * @param page - Current page number
 * @param limit - Items per page
 * @returns Response object with `data` and `meta` (total, page, limit, totalPages)
 */
export function buildPaginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
): PaginatedResponse<T> {
  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}
