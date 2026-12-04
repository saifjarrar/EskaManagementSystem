import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest } from '../../features/auth/models/login-request.model';
import { LoginResponse } from '../../features/auth/models/login-response.model';
import { TokenService } from './token.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenService = inject(TokenService);
  private readonly loginUrl = `${environment.apiBaseUrl}/Auth/login`;

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(this.loginUrl, request).pipe(
      tap((response) => {
        if (response.token && !response.requiresPasswordChange) {
          this.tokenService.setToken(response.token);
        }
      }),
    );
  }

  isAuthenticated(): boolean {
    return this.tokenService.hasToken();
  }

  signOut(): void {
    this.tokenService.clearToken();
  }
}
