import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import type {
  CreateGroupRequest,
  Group,
  UpdateGroupRequest,
} from '../models/group.model';

export interface GroupMember {
  userId: number;
  userName: string;
  email: string;
  isActive: boolean;
}

@Injectable({ providedIn: 'root' })
export class GroupsService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiBaseUrl}/Groups`;

  getGroups(searchTerm = '', companyId?: number | null): Observable<Group[]> {
    let params = new HttpParams();
    const search = searchTerm.trim();

    if (search) params = params.set('search', search);
    if (companyId) params = params.set('companyId', companyId);

    return this.http.get<Group[]>(this.endpoint, { params });
  }

  getGroupMembers(groupId: number): Observable<GroupMember[]> {
    return this.http.get<GroupMember[]>(`${this.endpoint}/${groupId}/members`);
  }

  createGroup(request: CreateGroupRequest): Observable<Group> {
    return this.http.post<Group>(this.endpoint, request);
  }

  updateGroup(id: number, request: UpdateGroupRequest): Observable<Group> {
    return this.http.put<Group>(`${this.endpoint}/${id}`, request);
  }

  deleteGroup(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.endpoint}/${id}`);
  }
}
