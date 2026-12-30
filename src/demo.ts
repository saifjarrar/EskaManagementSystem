import { HttpBackend, provideHttpClient } from '@angular/common/http';
import { signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withHashLocation } from '@angular/router';
import { routes } from './app/app.routes';
import { TokenService } from './app/core/services/token.service';
import { DemoComponent, previewRole } from './app/demo/demo';
import { DemoBackend } from './app/demo/demo-backend';
import { demoUser } from './app/demo/sample-data';
import type { UserRole } from './app/features/auth/models/login-response.model';

const role = previewRole();
const user = demoUser(role);
const session = {
  currentUser: signal({ username: user.email, name: user.name, role }).asReadonly(),
  hasToken: () => true,
  hasRole: (roles: readonly UserRole[]) => roles.includes(role),
} satisfies Pick<TokenService, 'currentUser' | 'hasToken' | 'hasRole'>;

bootstrapApplication(DemoComponent, {
  providers: [
    provideRouter(
      routes.filter((route) => route.path !== 'auth'),
      withHashLocation(),
    ),
    provideHttpClient(),
    { provide: HttpBackend, useValue: new DemoBackend(role) },
    { provide: TokenService, useValue: session },
  ],
}).catch((error) => console.error(error));
