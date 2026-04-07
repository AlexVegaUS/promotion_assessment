import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('starts as unauthenticated', () => {
    expect(service.isAuthenticated()).toBe(false);
    expect(service.isAdmin()).toBe(false);
    expect(service.user()).toBeNull();
  });

  it('login stores token and user, then navigates to dashboard', async () => {
    const loginPromise = service.login('admin@test.com', 'password');

    const req = httpMock.expectOne((r) => r.url.includes('/auth/login'));
    req.flush({
      token: 'jwt-token',
      user: { id: 'u1', name: 'Admin', email: 'admin@test.com', role: 'ADMIN' },
    });

    await loginPromise;

    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(true);
    expect(service.user()?.name).toBe('Admin');
    expect(service.getToken()).toBe('jwt-token');
    expect(localStorage.getItem('token')).toBe('jwt-token');
    expect(router.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('isAdmin returns false for RESIDENT role', async () => {
    const loginPromise = service.login('resident@test.com', 'password');

    httpMock.expectOne((r) => r.url.includes('/auth/login')).flush({
      token: 'jwt-token',
      user: { id: 'u2', name: 'Resident', email: 'resident@test.com', role: 'RESIDENT' },
    });

    await loginPromise;

    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(false);
  });

  it('logout clears state and navigates to login', async () => {
    const loginPromise = service.login('admin@test.com', 'pass');
    httpMock.expectOne((r) => r.url.includes('/auth/login')).flush({
      token: 'jwt',
      user: { id: 'u1', name: 'Admin', email: 'admin@test.com', role: 'ADMIN' },
    });
    await loginPromise;

    service.logout();

    expect(service.isAuthenticated()).toBe(false);
    expect(service.user()).toBeNull();
    expect(service.getToken()).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('restores session from localStorage', () => {
    localStorage.setItem('token', 'saved-token');
    localStorage.setItem('user', JSON.stringify({
      id: 'u1', name: 'Saved', email: 'saved@test.com', role: 'ADMIN',
    }));

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });

    const restored = TestBed.inject(AuthService);
    expect(restored.isAuthenticated()).toBe(true);
    expect(restored.user()?.name).toBe('Saved');
    expect(restored.getToken()).toBe('saved-token');
  });
});
