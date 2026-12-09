import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { ROLE_PERMISSIONS } from './features/auth/models/role-permissions.model';
import { MainLayoutComponent } from './layouts/main-layout/main-layout';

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
        data: { roles: ROLE_PERMISSIONS.dashboard },
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then(
            (feature) => feature.DASHBOARD_ROUTES,
          ),
      },
      {
        path: 'profile',
        canActivate: [roleGuard],
        data: { roles: ROLE_PERMISSIONS.profile },
        loadChildren: () =>
          import('./features/profile/profile.routes').then(
            (feature) => feature.PROFILE_ROUTES,
          ),
      },
      {
        path: 'users',
        canActivate: [roleGuard],
        data: { roles: ROLE_PERMISSIONS.users },
        loadChildren: () =>
          import('./features/users/users.routes').then((feature) => feature.USERS_ROUTES),
      },
      {
        path: 'groups',
        canActivate: [roleGuard],
        data: { roles: ROLE_PERMISSIONS.groups },
        loadChildren: () =>
          import('./features/groups/groups.routes').then((feature) => feature.GROUPS_ROUTES),
      },
      {
        path: 'companies',
        canActivate: [roleGuard],
        data: { roles: ROLE_PERMISSIONS.companies },
        loadChildren: () =>
          import('./features/companies/companies.routes').then(
            (feature) => feature.COMPANIES_ROUTES,
          ),
      },
      {
        path: 'reports',
        canActivate: [roleGuard],
        data: { roles: ROLE_PERMISSIONS.reports },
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