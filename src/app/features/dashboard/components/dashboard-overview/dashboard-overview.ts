import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';

import type { UserRole } from '../../../auth/models/login-response.model';
import { ROLE_PERMISSIONS } from '../../../auth/models/role-permissions.model';
import { TokenService } from '../../../../core/services/token.service';
import { UsersService } from '../../../users/services/users.service';
import { GroupsService } from '../../../groups/services/groups.service';
import { CompaniesService } from '../../../companies/services/companies.service';

interface WorkspaceShortcut {
  title: string;
  description: string;
  icon: string;
  route: string;
  allowedRoles: readonly UserRole[];
}

const WORKSPACE_SHORTCUTS: readonly WorkspaceShortcut[] = [
  {
    title: 'Users',
    description: 'View and manage the people in your organization.',
    icon: '👥',
    route: '/users',
    allowedRoles: ROLE_PERMISSIONS.users,
  },
  {
    title: 'Groups',
    description: 'Organize users into groups and manage memberships.',
    icon: '◫',
    route: '/groups',
    allowedRoles: ROLE_PERMISSIONS.groups,
  },
  {
    title: 'Companies',
    description: 'Manage the companies registered in the system.',
    icon: '▦',
    route: '/companies',
    allowedRoles: ROLE_PERMISSIONS.companies,
  },
  {
    title: 'Reports',
    description: 'Review system reports and management information.',
    icon: '▤',
    route: '/reports',
    allowedRoles: ROLE_PERMISSIONS.reports,
  },
];

const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  ESKA: 'You have access to system-wide management tools and reports.',
  Admin: 'You can manage users and groups within your company.',
  Normal: 'You can review your account details and manage your profile.',
};

@Component({
  selector: 'app-dashboard-overview',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard-overview.html',
  styleUrl: './dashboard-overview.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardOverviewComponent implements OnInit {
  private readonly tokenService = inject(TokenService);
  private readonly currentUser = this.tokenService.currentUser;
  private readonly usersService = inject(UsersService);
  private readonly groupsService = inject(GroupsService);
  private readonly companiesService = inject(CompaniesService);

  readonly metrics = signal({ users: 0, groups: 0, companies: 0 });
  readonly isLoadingMetrics = signal(false);
  readonly metricsError = signal('');

  readonly displayName = computed(
    () => this.currentUser()?.name.trim() || 'there',
  );
  readonly roleLabel = computed(() => this.currentUser()?.role ?? 'User');
  readonly roleDescription = computed(() => {
    const role = this.currentUser()?.role;

    return role ? ROLE_DESCRIPTIONS[role] : 'Your workspace is ready.';
  });
  readonly workspaceItems = computed(() => {
    const role = this.currentUser()?.role;

    return WORKSPACE_SHORTCUTS.filter(
      (shortcut) => role !== undefined && shortcut.allowedRoles.includes(role),
    );
  });
  readonly availableToolsCount = computed(() => this.workspaceItems().length);
  ngOnInit(): void {
    this.loadMetrics();
  }

  private loadMetrics(): void {
    const role = this.currentUser()?.role;
    if (role !== 'ESKA' && role !== 'Admin') return;

    this.isLoadingMetrics.set(true);
    this.metricsError.set('');
    forkJoin({
      users: this.usersService.getUsers(''),
      groups: this.groupsService.getGroups(),
      companies: role === 'ESKA'
        ? this.companiesService.getCompanies()
        : of([]),
    })
      .pipe(finalize(() => this.isLoadingMetrics.set(false)))
      .subscribe({
        next: result => this.metrics.set({
          users: result.users.length,
          groups: result.groups.length,
          companies: result.companies.length,
        }),
        error: () => this.metricsError.set('Unable to load workspace statistics. Please refresh to try again.'),
      });
  }

  readonly todayLabel = new Intl.DateTimeFormat('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());
}