import { Routes } from '@angular/router';

export const REPORTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/users-groups-report/users-groups-report').then(
        (component) => component.UsersGroupsReportComponent,
      ),
  },
];
