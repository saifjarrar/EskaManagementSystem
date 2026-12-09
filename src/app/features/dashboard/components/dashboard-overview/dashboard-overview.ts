import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import type { UserRole } from '../../../auth/models/login-response.model';
import { ROLE_PERMISSIONS } from '../../../auth/models/role-permissions.model';
import { TokenService } from '../../../../core/services/token.service';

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

@Component({
  selector: 'app-dashboard-overview',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard-overview.html',
  styleUrl: './dashboard-overview.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardOverviewComponent {
  private readonly tokenService = inject(TokenService);
  private readonly currentUser = this.tokenService.currentUser;

  readonly displayName = computed(
    () => this.currentUser()?.name.trim() || 'there',
  );
  readonly roleLabel = computed(() => this.currentUser()?.role ?? 'User');
  readonly workspaceItems = computed(() => {
    const role = this.currentUser()?.role;

    return WORKSPACE_SHORTCUTS.filter(
      (shortcut) => role !== undefined && shortcut.allowedRoles.includes(role),
    );
  });
}