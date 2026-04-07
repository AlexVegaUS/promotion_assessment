import { parsePagination, buildPaginatedResponse } from '../utils/pagination';

describe('parsePagination', () => {
  it('returns defaults when no query is provided', () => {
    const result = parsePagination({});
    expect(result).toEqual({ page: 1, limit: 10, skip: 0 });
  });

  it('parses valid page and limit', () => {
    const result = parsePagination({ page: '3', limit: '20' });
    expect(result).toEqual({ page: 3, limit: 20, skip: 40 });
  });

  it('clamps page to minimum of 1', () => {
    const result = parsePagination({ page: '0' });
    expect(result.page).toBe(1);

    const result2 = parsePagination({ page: '-5' });
    expect(result2.page).toBe(1);
  });

  it('clamps limit to range 1–100', () => {
    expect(parsePagination({ limit: '0' }).limit).toBe(1);
    expect(parsePagination({ limit: '200' }).limit).toBe(100);
    expect(parsePagination({ limit: '-1' }).limit).toBe(1);
  });

  it('calculates skip correctly', () => {
    const result = parsePagination({ page: '5', limit: '15' });
    expect(result.skip).toBe(60);
  });
});

describe('buildPaginatedResponse', () => {
  it('builds the correct envelope structure', () => {
    const data = [{ id: '1' }, { id: '2' }];
    const result = buildPaginatedResponse(data, 25, 2, 10);

    expect(result).toEqual({
      data,
      meta: {
        total: 25,
        page: 2,
        limit: 10,
        totalPages: 3,
      },
    });
  });

  it('calculates totalPages with ceiling division', () => {
    const result = buildPaginatedResponse([], 1, 1, 10);
    expect(result.meta.totalPages).toBe(1);
  });

  it('returns 0 totalPages when total is 0', () => {
    const result = buildPaginatedResponse([], 0, 1, 10);
    expect(result.meta.totalPages).toBe(0);
  });
});
