import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ParkingSpotService } from './parking-spot.service';

describe('ParkingSpotService', () => {
  let service: ParkingSpotService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(ParkingSpotService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('getAll() sends GET to /parking-spots', async () => {
    const promise = service.getAll();

    const req = httpMock.expectOne((r) => r.method === 'GET' && r.url.includes('/parking-spots'));
    req.flush([{ id: 'p1', label: 'A1', isActive: true }]);

    const result = await promise;
    expect(result).toHaveLength(1);
    expect(result[0].label).toBe('A1');
  });

  it('create() sends POST with label', async () => {
    const promise = service.create('B1');

    const req = httpMock.expectOne((r) => r.method === 'POST' && r.url.includes('/parking-spots'));
    expect(req.request.body).toEqual({ label: 'B1' });
    req.flush({ id: 'p2' });

    await promise;
  });

  it('update() sends PUT with data', async () => {
    const promise = service.update('p1', { label: 'A2' });

    const req = httpMock.expectOne((r) => r.method === 'PUT' && r.url.includes('/parking-spots/p1'));
    expect(req.request.body).toEqual({ label: 'A2' });
    req.flush({ id: 'p1' });

    await promise;
  });

  it('delete() sends DELETE', async () => {
    const promise = service.delete('p1');

    httpMock.expectOne((r) => r.method === 'DELETE' && r.url.includes('/parking-spots/p1')).flush(null);

    await promise;
  });
});
