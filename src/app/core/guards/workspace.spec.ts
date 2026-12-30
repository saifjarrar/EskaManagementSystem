import { provideHttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from '../../app.routes';
import type { UserRole } from '../../features/auth/models/login-response.model';
import { TokenService } from '../services/token.service';

@Component({ template: '' })
class Page {}

describe('Workspace route access', () => {
  beforeEach(() => {
    const workspace = routes.find((route) => route.path === '')!;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([
          { path: 'auth/login', component: Page },
          {
            path: '',
            canActivate: workspace.canActivate,
            children: workspace
              .children!.filter((route) => route.path)
              .map(({ path, canActivate, data }) => ({ path, canActivate, data, component: Page })),
          },
        ]),
      ],
    });
  });

  afterEach(() => TestBed.inject(TokenService).clearSession());

  const permissions: Record<UserRole, string[]> = {
    ESKA: ['dashboard', 'profile', 'users', 'groups', 'companies', 'reports'],
    Admin: ['dashboard', 'profile', 'users', 'groups'],
    Normal: ['profile'],
  };

  for (const role of Object.keys(permissions) as UserRole[]) {
    it('enforces direct navigation for ' + role, async () => {
      TestBed.inject(TokenService).setSession('example', { name: 'Demo', username: 'demo', role });
      const harness = await RouterTestingHarness.create();
      for (const path of permissions.ESKA) {
        await harness.navigateByUrl('/' + path);
        const fallback = role === 'Normal' ? 'profile' : 'dashboard';
        expect(TestBed.inject(Router).url).toBe(
          '/' + (permissions[role].includes(path) ? path : fallback),
        );
      }
    });
  }

  it('clears an orphaned token and returns to login when the stored user is invalid', async () => {
    sessionStorage.setItem('eska.access-token', 'example');
    sessionStorage.setItem('eska.authenticated-user', 'invalid');
    await RouterTestingHarness.create('/users');
    expect(TestBed.inject(Router).url).toBe('/auth/login');
    expect(TestBed.inject(TokenService).token()).toBeNull();
    expect(sessionStorage.getItem('eska.access-token')).toBeNull();
  });
});
