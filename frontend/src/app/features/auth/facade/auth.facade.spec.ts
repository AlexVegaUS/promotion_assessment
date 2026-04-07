import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthFacade } from './auth.facade';
import { AuthService } from '../../../core/services/auth/auth.service';

describe('AuthFacade', () => {
  let facade: AuthFacade;
  let authService: AuthService;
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

    facade = TestBed.inject(AuthFacade);
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => localStorage.clear());

  it('starts as unauthenticated with no error', () => {
    expect(facade.isAuthenticated()).toBe(false);
    expect(facade.isAdmin()).toBe(false);
    expect(facade.user()).toBeNull();
    expect(facade.error()).toBeNull();
    expect(facade.isLoading()).toBe(false);
  });

  it('login delegates to AuthService and resets loading', async () => {
    vi.spyOn(authService, 'login').mockResolvedValue();

    await facade.login('admin@test.com', 'password');

    expect(authService.login).toHaveBeenCalledWith('admin@test.com', 'password');
    expect(facade.isLoading()).toBe(false);
    expect(facade.error()).toBeNull();
  });

  it('login sets error on failure', async () => {
    vi.spyOn(authService, 'login').mockRejectedValue(new Error('bad'));

    await facade.login('bad@test.com', 'wrong');

    expect(facade.isLoading()).toBe(false);
    expect(facade.error()).toBe('Invalid email or password. Please try again.');
  });

  it('logout delegates to AuthService', () => {
    vi.spyOn(authService, 'logout');

    facade.logout();

    expect(authService.logout).toHaveBeenCalled();
  });
});
