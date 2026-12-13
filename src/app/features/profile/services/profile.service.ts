import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import type { ChangePasswordRequest } from '../models/change-password-request.model';
import type { UserProfile } from '../models/user-profile.model';
import type { UpdateMyProfileRequest } from '../models/update-my-profile.model';

export interface MyGroupSummary {
  groupId: number;
  groupName: string;
  description?: string | null;
  isActive: boolean;
  companyName: string;
}

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly http = inject(HttpClient);
  private readonly currentUserEndpoint = `${environment.apiBaseUrl}/Users/me`;
  private readonly myGroupsEndpoint = `${environment.apiBaseUrl}/UserGroups/me`;
  private readonly changePasswordEndpoint = `${environment.apiBaseUrl}/Auth/change-password`;

  getMyGroups(): Observable<{ groups: MyGroupSummary[] }> {
    return this.http.get<{ groups: MyGroupSummary[] }>(this.myGroupsEndpoint);
  }

  getCurrentUserProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(this.currentUserEndpoint);
  }

  updateMyProfile(request: UpdateMyProfileRequest): Observable<UserProfile> {
    return this.http.put<UserProfile>(this.currentUserEndpoint, request);
  }

  changePassword(request: ChangePasswordRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      this.changePasswordEndpoint,
      request,
    );
  }
}