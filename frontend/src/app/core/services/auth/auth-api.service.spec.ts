import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthApiService } from './auth-api.service';

describe('AuthApiService', () => {
  let service: AuthApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(AuthApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('sends POST to /auth/login with credentials', async () => {
    const response = { token: 'jwt', user: { id: 'u1', name: 'Admin', email: 'a@t.com', role: 'ADMIN' } };
    const promise = service.login('a@t.com', 'pass');

    const req = httpMock.expectOne((r) => r.method === 'POST' && r.url.includes('/auth/login'));
    expect(req.request.body).toEqual({ email: 'a@t.com', password: 'pass' });
    req.flush(response);

    const result = await promise;
    expect(result.token).toBe('jwt');
    expect(result.user.role).toBe('ADMIN');
  });
});
