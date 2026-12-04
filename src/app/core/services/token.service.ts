import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TokenService {
  private readonly accessToken = signal<string | null>(null);

  readonly token = this.accessToken.asReadonly();

  setToken(token: string): void {
    this.accessToken.set(token);
  }

  clearToken(): void {
    this.accessToken.set(null);
  }

  hasToken(): boolean {
    return this.accessToken() !== null;
  }
}
