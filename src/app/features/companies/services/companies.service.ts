import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import type {
  Company,
  CreateCompanyRequest,
  UpdateCompanyRequest,
} from '../models/company.model';

@Injectable({ providedIn: 'root' })
export class CompaniesService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiBaseUrl}/Companies`;

  getCompanies(searchTerm = ''): Observable<Company[]> {
    let params = new HttpParams();
    const search = searchTerm.trim();

    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<Company[]>(this.endpoint, { params });
  }

  createCompany(request: CreateCompanyRequest): Observable<Company> {
    return this.http.post<Company>(this.endpoint, request);
  }

  updateCompany(id: number, request: UpdateCompanyRequest): Observable<Company> {
    return this.http.put<Company>(`${this.endpoint}/${id}`, request);
  }

  deleteCompany(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.endpoint}/${id}`);
  }
}
