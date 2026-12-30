import { HttpBackend, HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { defer, of } from 'rxjs';
import { environment } from '../../environments/environment';
import type { UserRole } from '../features/auth/models/login-response.model';
import { companies, demoUser, groups, memberships, users } from './sample-data';

// No network fallback, even for unexpected requests or a direct URL.
export class DemoBackend implements HttpBackend {
  constructor(private readonly role: UserRole) {}

  handle(request: HttpRequest<unknown>) {
    return defer(() => {
      const prefix = environment.apiBaseUrl + '/';
      if (request.method !== 'GET' || !request.url.startsWith(prefix)) {
        throw new HttpErrorResponse({ status: 403 });
      }
      const data = this.read(request.url.slice(prefix.length), request);
      if (data === undefined) throw new HttpErrorResponse({ status: 404 });
      return of(new HttpResponse({ body: structuredClone(data) }));
    });
  }

  private read(path: string, request: HttpRequest<unknown>) {
    const me = demoUser(this.role);
    if (path === 'Users/me') return me;
    if (path === 'UserGroups/me')
      return {
        userId: me.id,
        groups: memberships(me).map((group) => ({
          ...group,
          groupId: group.id,
          groupName: group.name,
        })),
      };
    if (this.role === 'Normal') return undefined;

    const term = request.params.get('search')?.trim().toLowerCase() ?? '';
    const companyId =
      this.role === 'Admin' ? me.companyId : Number(request.params.get('companyId'));
    const matches = (...values: string[]) =>
      values.some((value) => value.toLowerCase().includes(term));
    const visibleUsers = users.filter(
      (user) => (!companyId || user.companyId === companyId) && matches(user.name, user.email),
    );
    const visibleGroups = groups.filter(
      (group) =>
        (!companyId || group.companyId === companyId) && matches(group.name, group.description),
    );
    if (path === 'Users') return visibleUsers;
    if (path === 'Groups') return visibleGroups;
    const groupId = path.match(/^Groups\/(\d+)\/members$/)?.[1];
    if (groupId && visibleGroups.some((group) => group.id === Number(groupId))) {
      return visibleUsers
        .filter((user) => memberships(user).some((g) => g.id === Number(groupId)))
        .map((user) => ({
          userId: user.id,
          userName: user.name,
          email: user.email,
          isActive: user.isActive,
        }));
    }
    if (this.role !== 'ESKA') return undefined;
    if (path === 'Companies')
      return companies.filter((company) => matches(company.name, company.email));
    if (path === 'Reports/users-groups')
      return visibleUsers.map((user) => ({
        userId: user.id,
        userName: user.name,
        email: user.email,
        companyName: user.companyName,
        groupNames: memberships(user).map((group) => group.name),
      }));
    return undefined;
  }
}
