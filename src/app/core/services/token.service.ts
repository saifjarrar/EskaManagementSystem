import { Injectable, signal } from '@angular/core';

const ACCESS_TOKEN_KEY = 'eska.access-token';

@Injectable({ providedIn: 'root' })
export class TokenService {
  private readonly accessToken = signal<string | null>(
    sessionStorage.getItem(ACCESS_TOKEN_KEY),
  );

  readonly token = this.accessToken.asReadonly();

  setToken(token: string): void {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
    this.accessToken.set(token);
  }

  clearToken(): void {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    this.accessToken.set(null);
  }

  hasToken(): boolean {
    return this.accessToken() !== null;
  }
}
