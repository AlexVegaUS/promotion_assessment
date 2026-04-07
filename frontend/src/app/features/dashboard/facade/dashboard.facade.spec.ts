import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { DashboardFacade } from './dashboard.facade';
import { DashboardService } from '../../../core/services/dashboard/dashboard.service';
import { AuthService } from '../../../core/services/auth/auth.service';

describe('DashboardFacade', () => {
  let facade: DashboardFacade;
  let dashboardService: DashboardService;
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

    facade = TestBed.inject(DashboardFacade);
    dashboardService = TestBed.inject(DashboardService);
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => localStorage.clear());

  it('starts with zero stats', () => {
    expect(facade.stats()).toEqual({
      totalResidents: 0,
      activeResidents: 0,
      totalSpots: 0,
      totalRaffles: 0,
    });
    expect(facade.isLoading()).toBe(false);
  });

  it('loads stats via DashboardService for non-admin', async () => {
    vi.spyOn(dashboardService, 'getStats').mockResolvedValue({
      totalResidents: 0,
      activeResidents: 0,
      totalSpots: 0,
      totalRaffles: 5,
    });

    await facade.loadStats();

    expect(dashboardService.getStats).toHaveBeenCalledWith(false);
    expect(facade.stats().totalRaffles).toBe(5);
    expect(facade.isLoading()).toBe(false);
  });

  it('handles errors gracefully', async () => {
    vi.spyOn(dashboardService, 'getStats').mockRejectedValue(new Error('fail'));

    await facade.loadStats();

    expect(facade.stats().totalRaffles).toBe(0);
    expect(facade.isLoading()).toBe(false);
  });
});
