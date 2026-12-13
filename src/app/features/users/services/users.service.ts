import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import type {
  CompanyOption,
  CreateUserRequest,
  UpdateUserRequest,
  User,
} from '../models/user.model';

export interface GroupOption {
  id: number;
  name: string;
  companyId: number;
  isActive: boolean;
}

export interface UserGroupsResponse {
  userId: number;
  groups: Array<{ groupId: number; groupName: string }>;
}

@Injectable({ providedIn: 'root' })
export class UsersService {
  private readonly http = inject(HttpClient);
  private readonly usersEndpoint = `${environment.apiBaseUrl}/Users`;
  private readonly companiesEndpoint = `${environment.apiBaseUrl}/Companies`;
  private readonly groupsEndpoint = `${environment.apiBaseUrl}/Groups`;
  private readonly userGroupsEndpoint = `${environment.apiBaseUrl}/UserGroups`;

  getUsers(searchTerm: string): Observable<User[]> {
    let params = new HttpParams();

    if (searchTerm.trim()) {
      params = params.set('search', searchTerm.trim());
    }

    return this.http.get<User[]>(this.usersEndpoint, { params });
  }

  getCompanies(): Observable<CompanyOption[]> {
    return this.http.get<CompanyOption[]>(this.companiesEndpoint);
  }

  getGroups(): Observable<GroupOption[]> {
    return this.http.get<GroupOption[]>(this.groupsEndpoint);
  }

  getUserGroups(userId: number): Observable<UserGroupsResponse> {
    return this.http.get<UserGroupsResponse>(`${this.userGroupsEndpoint}/${userId}`);
  }

  assignUserGroups(userId: number, groupIds: number[]): Observable<UserGroupsResponse> {
    return this.http.put<UserGroupsResponse>(`${this.userGroupsEndpoint}/${userId}`, { groupIds });
  }

  createUser(request: CreateUserRequest): Observable<User> {
    return this.http.post<User>(this.usersEndpoint, request);
  }

  updateUser(id: number, request: UpdateUserRequest): Observable<User> {
    return this.http.put<User>(`${this.usersEndpoint}/${id}`, request);
  }

  deleteUser(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.usersEndpoint}/${id}`);
  }
}
