import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import type { UsersGroupsReportItem } from '../models/users-groups-report.model';

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiBaseUrl}/Reports`;

  getUsersGroupsReport(
    companyId: number | null,
    search: string,
  ): Observable<UsersGroupsReportItem[]> {
    let params = new HttpParams();
    const term = search.trim();

    if (companyId !== null) {
      params = params.set('companyId', companyId);
    }

    if (term) {
      params = params.set('search', term);
    }

    return this.http.get<UsersGroupsReportItem[]>(
      `${this.endpoint}/users-groups`,
      { params },
    );
  }
}
