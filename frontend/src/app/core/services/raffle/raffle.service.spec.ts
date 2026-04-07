import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RaffleService } from './raffle.service';

describe('RaffleService', () => {
  let service: RaffleService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(RaffleService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('run() sends POST to /raffle/run', async () => {
    const session = { id: 's1', triggeredBy: 'ADMIN', createdAt: '2025-01-01', results: [] };
    const promise = service.run();

    const req = httpMock.expectOne((r) => r.method === 'POST' && r.url.includes('/raffle/run'));
    req.flush(session);

    expect(await promise).toEqual(session);
  });

  it('getHistory() sends GET with pagination params', async () => {
    const promise = service.getHistory(2, 5);

    const req = httpMock.expectOne((r) => r.method === 'GET' && r.url.includes('/raffle/history?page=2&limit=5'));
    req.flush({ data: [], meta: { total: 0, page: 2, limit: 5, totalPages: 0 } });

    const result = await promise;
    expect(result.meta.page).toBe(2);
  });

  it('getSession() sends GET with session ID', async () => {
    const session = { id: 's1', triggeredBy: 'ADMIN', createdAt: '2025-01-01', results: [] };
    const promise = service.getSession('s1');

    const req = httpMock.expectOne((r) => r.method === 'GET' && r.url.includes('/raffle/history/s1'));
    req.flush(session);

    expect((await promise).id).toBe('s1');
  });
});
