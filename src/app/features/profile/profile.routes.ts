import { Routes } from '@angular/router';

export const PROFILE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/profile-overview/profile-overview').then(
        (component) => component.ProfileOverviewComponent,
      ),
  },
];
