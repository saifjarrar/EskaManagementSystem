import { Routes } from '@angular/router';

export const COMPANIES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/companies-list/companies-list').then(
        (component) => component.CompaniesListComponent,
      ),
  },
];
