import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { UserRole } from './features/auth/models/login-response.model';
import { MainLayoutComponent } from './layouts/main-layout/main-layout';

const DASHBOARD_ROLES: readonly UserRole[] = ['ESKA', 'Admin'];
const PROFILE_ROLES: readonly UserRole[] = ['ESKA', 'Admin', 'Normal'];
const USER_MANAGEMENT_ROLES: readonly UserRole[] = ['ESKA', 'Admin'];
const ESKA_ONLY_ROLES: readonly UserRole[] = ['ESKA'];

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes').then((feature) => feature.AUTH_ROUTES),
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        canActivate: [roleGuard],
        data: { roles: DASHBOARD_ROLES },
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then(
            (feature) => feature.DASHBOARD_ROUTES,
          ),
      },
      {
        path: 'profile',
        canActivate: [roleGuard],
        data: { roles: PROFILE_ROLES },
        loadChildren: () =>
          import('./features/profile/profile.routes').then(
            (feature) => feature.PROFILE_ROUTES,
          ),
      },
      {
        path: 'users',
        canActivate: [roleGuard],
        data: { roles: USER_MANAGEMENT_ROLES },
        loadChildren: () =>
          import('./features/users/users.routes').then((feature) => feature.USERS_ROUTES),
      },
      {
        path: 'groups',
        canActivate: [roleGuard],
        data: { roles: ESKA_ONLY_ROLES },
        loadChildren: () =>
          import('./features/groups/groups.routes').then((feature) => feature.GROUPS_ROUTES),
      },
      {
        path: 'companies',
        canActivate: [roleGuard],
        data: { roles: ESKA_ONLY_ROLES },
        loadChildren: () =>
          import('./features/companies/companies.routes').then(
            (feature) => feature.COMPANIES_ROUTES,
          ),
      },
      {
        path: 'reports',
        canActivate: [roleGuard],
        data: { roles: ESKA_ONLY_ROLES },
        loadChildren: () =>
          import('./features/reports/reports.routes').then((feature) => feature.REPORTS_ROUTES),
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];