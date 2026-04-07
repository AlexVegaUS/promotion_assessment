import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ResidentService } from './resident.service';

describe('ResidentService', () => {
  let service: ResidentService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(ResidentService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('getAll() sends GET with pagination params', async () => {
    const promise = service.getAll(1, 10);

    const req = httpMock.expectOne((r) => r.method === 'GET' && r.url.includes('/residents?page=1&limit=10'));
    req.flush({ data: [{ id: 'u1', name: 'Alice' }], meta: { total: 1, page: 1, limit: 10, totalPages: 1 } });

    const result = await promise;
    expect(result.data).toHaveLength(1);
  });

  it('create() sends POST with resident data', async () => {
    const data = { name: 'Bob', email: 'bob@t.com', password: 'pass' };
    const promise = service.create(data);

    const req = httpMock.expectOne((r) => r.method === 'POST' && r.url.includes('/residents'));
    expect(req.request.body).toEqual(data);
    req.flush({ id: 'u2' });

    await promise;
  });

  it('update() sends PUT with partial data', async () => {
    const promise = service.update('u1', { name: 'Updated' });

    const req = httpMock.expectOne((r) => r.method === 'PUT' && r.url.includes('/residents/u1'));
    expect(req.request.body).toEqual({ name: 'Updated' });
    req.flush({ id: 'u1' });

    await promise;
  });

  it('delete() sends DELETE', async () => {
    const promise = service.delete('u1');

    httpMock.expectOne((r) => r.method === 'DELETE' && r.url.includes('/residents/u1')).flush(null);

    await promise;
  });
});
