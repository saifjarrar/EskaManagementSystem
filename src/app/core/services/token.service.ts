import { Injectable, signal } from '@angular/core';
import { UserRole } from '../../features/auth/models/login-response.model';

export interface AuthenticatedUser {
  username: string;
  name: string;
  role: UserRole;
}

const ACCESS_TOKEN_KEY = 'eska.access-token';
const AUTHENTICATED_USER_KEY = 'eska.authenticated-user';

@Injectable({ providedIn: 'root' })
export class TokenService {
  private readonly accessToken = signal<string | null>(
    sessionStorage.getItem(ACCESS_TOKEN_KEY),
  );
  private readonly authenticatedUser = signal<AuthenticatedUser | null>(
    this.readAuthenticatedUser(),
  );

  readonly token = this.accessToken.asReadonly();
  readonly currentUser = this.authenticatedUser.asReadonly();

  setToken(token: string): void {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
    this.accessToken.set(token);
  }

  setSession(token: string, user: AuthenticatedUser): void {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
    sessionStorage.setItem(AUTHENTICATED_USER_KEY, JSON.stringify(user));
    this.accessToken.set(token);
    this.authenticatedUser.set(user);
  }

  clearToken(): void {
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

  private readAuthenticatedUser(): AuthenticatedUser | null {
    const storedUser = sessionStorage.getItem(AUTHENTICATED_USER_KEY);

    if (!storedUser) {
      return null;
    }

    try {
      const user = JSON.parse(storedUser) as AuthenticatedUser;
      const validRoles: UserRole[] = ['ESKA', 'Admin', 'Normal'];

      return user &&
        typeof user.username === 'string' &&
        typeof user.name === 'string' &&
        validRoles.includes(user.role)
        ? user
        : null;
    } catch {
      sessionStorage.removeItem(AUTHENTICATED_USER_KEY);
      return null;
    }
  }
}
