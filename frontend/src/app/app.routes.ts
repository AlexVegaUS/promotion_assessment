import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    loadComponent: () =>
      import('./shared/ui/layout/layout.component').then((m) => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'residents',
        loadComponent: () =>
          import('./features/residents/residents.component').then((m) => m.ResidentsComponent),
        canActivate: [adminGuard],
      },
      {
        path: 'parking-spots',
        loadComponent: () =>
          import('./features/raffle/components/parking-spots/parking-spots.component').then(
            (m) => m.ParkingSpotsComponent,
          ),
        canActivate: [adminGuard],
      },
      {
        path: 'raffle',
        loadComponent: () =>
          import('./features/raffle/raffle.component').then((m) => m.RaffleComponent),
        canActivate: [adminGuard],
      },
      {
        path: 'history',
        loadComponent: () =>
          import('./features/history/history.component').then((m) => m.HistoryComponent),
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
