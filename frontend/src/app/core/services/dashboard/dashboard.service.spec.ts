import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(DashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('getStats() returns only raffle count for non-admin', async () => {
    const promise = service.getStats(false);

    httpMock.expectOne((r) => r.url.includes('/raffle/history')).flush({
      data: [],
      meta: { total: 5, page: 1, limit: 1, totalPages: 5 },
    });

    const stats = await promise;
    expect(stats.totalRaffles).toBe(5);
    expect(stats.totalResidents).toBe(0);
    expect(stats.totalSpots).toBe(0);
  });

  it('getStats() returns full stats for admin', async () => {
    const promise = service.getStats(true);

    httpMock.expectOne((r) => r.url.includes('/raffle/history')).flush({
      data: [],
      meta: { total: 3, page: 1, limit: 1, totalPages: 3 },
    });
    httpMock.expectOne((r) => r.url.includes('/residents')).flush({
      data: [],
      meta: { total: 10, page: 1, limit: 1, totalPages: 10, activeTotal: 8 },
    });
    httpMock.expectOne((r) => r.url.includes('/parking-spots')).flush([
      { id: 'p1', label: 'A1', isActive: true },
      { id: 'p2', label: 'A2', isActive: false },
    ]);

    const stats = await promise;
    expect(stats.totalResidents).toBe(10);
    expect(stats.activeResidents).toBe(8);
    expect(stats.totalSpots).toBe(1);
    expect(stats.totalRaffles).toBe(3);
  });
});
