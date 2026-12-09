import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import type { UserRole } from '../../features/auth/models/login-response.model';
import { AuthService } from '../services/auth.service';
import { TokenService } from '../services/token.service';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const tokenService = inject(TokenService);
  const router = inject(Router);
  const allowedRoles = route.data['roles'] as readonly UserRole[] | undefined;

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/auth/login']);
  }

  if (allowedRoles === undefined || tokenService.hasRole(allowedRoles)) {
    return true;
  }

  const fallbackRoute =
    tokenService.currentUser()?.role === 'Normal' ? '/profile' : '/dashboard';

  return router.createUrlTree([fallbackRoute]);
};