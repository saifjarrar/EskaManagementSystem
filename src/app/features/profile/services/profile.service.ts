import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import type { ChangePasswordRequest } from '../models/change-password-request.model';
import type { UserProfile } from '../models/user-profile.model';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly http = inject(HttpClient);
  private readonly currentUserEndpoint = `${environment.apiBaseUrl}/Users/me`;
  private readonly changePasswordEndpoint = `${environment.apiBaseUrl}/Auth/change-password`;

  getCurrentUserProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(this.currentUserEndpoint);
  }

  changePassword(request: ChangePasswordRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      this.changePasswordEndpoint,
      request,
    );
  }
}