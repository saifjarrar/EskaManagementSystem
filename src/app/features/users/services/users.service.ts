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

@Injectable({ providedIn: 'root' })
export class UsersService {
  private readonly http = inject(HttpClient);
  private readonly usersEndpoint = `${environment.apiBaseUrl}/Users`;
  private readonly companiesEndpoint = `${environment.apiBaseUrl}/Companies`;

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
