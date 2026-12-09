import { Routes } from '@angular/router';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/users-list/users-list').then(
        (component) => component.UsersListComponent,
      ),
  },
];