import { Injectable, signal } from '@angular/core';

import type { UserRole } from '../../features/auth/models/login-response.model';

export interface AuthenticatedUser {
  username: string;
  name: string;
  role: UserRole;
}

const ACCESS_TOKEN_KEY = 'eska.access-token';
const AUTHENTICATED_USER_KEY = 'eska.authenticated-user';
const VALID_USER_ROLES: readonly UserRole[] = ['ESKA', 'Admin', 'Normal'];

@Injectable({ providedIn: 'root' })
export class TokenService {
  private readonly accessToken = signal<string | null>(
    sessionStorage.getItem(ACCESS_TOKEN_KEY),
  );
  private readonly authenticatedUser = signal<AuthenticatedUser | null>(
    this.getStoredUser(),
  );

  readonly token = this.accessToken.asReadonly();
  readonly currentUser = this.authenticatedUser.asReadonly();

  constructor() {
    if (!this.accessToken() || !this.authenticatedUser()) {
      this.clearSession();
    }
  }

  setSession(token: string, user: AuthenticatedUser): void {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
    sessionStorage.setItem(AUTHENTICATED_USER_KEY, JSON.stringify(user));

    this.accessToken.set(token);
    this.authenticatedUser.set(user);
  }

  clearSession(): void {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(AUTHENTICATED_USER_KEY);

    this.accessToken.set(null);
    this.authenticatedUser.set(null);
  }

  hasToken(): boolean {
    return Boolean(this.accessToken());
  }

  hasRole(allowedRoles: readonly UserRole[]): boolean {
    const currentRole = this.authenticatedUser()?.role;

    return currentRole !== undefined && allowedRoles.includes(currentRole);
  }

  private getStoredUser(): AuthenticatedUser | null {
    const storedUser = sessionStorage.getItem(AUTHENTICATED_USER_KEY);

    if (!storedUser) {
      return null;
    }

    try {
      const user: unknown = JSON.parse(storedUser);

      if (this.isAuthenticatedUser(user)) {
        return user;
      }
    } catch {
      // Invalid session data is cleared below so the app starts in a safe state.
    }

    sessionStorage.removeItem(AUTHENTICATED_USER_KEY);
    return null;
  }

  private isAuthenticatedUser(value: unknown): value is AuthenticatedUser {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const user = value as Record<string, unknown>;

    return (
      typeof user['username'] === 'string' &&
      typeof user['name'] === 'string' &&
      typeof user['role'] === 'string' &&
      VALID_USER_ROLES.includes(user['role'] as UserRole)
    );
  }
}