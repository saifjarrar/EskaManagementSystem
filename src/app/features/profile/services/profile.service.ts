import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import type { UserProfile } from '../models/user-profile.model';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly http = inject(HttpClient);
  private readonly currentUserEndpoint = `${environment.apiBaseUrl}/Users/me`;

  getCurrentUserProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(this.currentUserEndpoint);
  }
}