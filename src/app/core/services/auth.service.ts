import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { ChangePasswordRequest } from '../../features/auth/models/change-password-request.model';
import type { ForgotPasswordRequest } from '../../features/auth/models/forgot-password-request.model';
import type { LoginRequest } from '../../features/auth/models/login-request.model';
import type { LoginResponse } from '../../features/auth/models/login-response.model';
import type { ResetPasswordRequest } from '../../features/auth/models/reset-password-request.model';
import { TokenService } from './token.service';

interface AuthOperationResponse {
  message: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenService = inject(TokenService);
  private readonly authEndpoint = `${environment.apiBaseUrl}/Auth`;

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.authEndpoint}/login`, request)
      .pipe(
        tap((response) => {
          if (!response.token || response.requiresPasswordChange) {
            return;
          }

          this.tokenService.setSession(response.token, {
            username: response.username,
            name: response.name,
            role: response.role,
          });
        }),
      );
  }

  changePassword(request: ChangePasswordRequest): Observable<AuthOperationResponse> {
    return this.http.post<AuthOperationResponse>(
      `${this.authEndpoint}/change-password`,
      request,
    );
  }

  requestPasswordReset(
    request: ForgotPasswordRequest,
  ): Observable<AuthOperationResponse> {
    return this.http.post<AuthOperationResponse>(
      `${this.authEndpoint}/forgot-password`,
      request,
    );
  }

  resetPassword(request: ResetPasswordRequest): Observable<AuthOperationResponse> {
    return this.http.post<AuthOperationResponse>(
      `${this.authEndpoint}/reset-password`,
      request,
    );
  }

  isAuthenticated(): boolean {
    return this.tokenService.hasToken();
  }

  signOut(): void {
    this.tokenService.clearSession();
  }
}