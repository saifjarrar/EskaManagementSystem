import { Routes } from '@angular/router';

export const GROUPS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/groups-list/groups-list').then(
        (component) => component.GroupsListComponent,
      ),
  },
];