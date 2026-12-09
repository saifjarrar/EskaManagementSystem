import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { TokenService } from '../../services/token.service';
import { ROLE_PERMISSIONS } from '../../../features/auth/models/role-permissions.model';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly tokenService = inject(TokenService);

  readonly currentUser = this.tokenService.currentUser;
  readonly currentYear = new Date().getFullYear();

  readonly userInitial = computed(() => {
    const displayName = this.currentUser()?.name.trim();

    return displayName ? displayName.charAt(0).toUpperCase() : 'U';
  });

  readonly canManageUsers = computed(() => {
    const currentRole = this.currentUser()?.role;

    return currentRole !== undefined && ROLE_PERMISSIONS.users.includes(currentRole);
  });

  readonly canManageGroups = computed(() => {\n    const currentRole = this.currentUser()?.role;\n\n    return currentRole !== undefined && ROLE_PERMISSIONS.groups.includes(currentRole);\n  });\n\n  readonly isEskaUser = computed(() => {
    const currentRole = this.currentUser()?.role;

    return currentRole !== undefined && ROLE_PERMISSIONS.groups.includes(currentRole);
  });

  readonly canAccessDashboard = computed(() => {
    const currentRole = this.currentUser()?.role;

    return currentRole !== undefined && ROLE_PERMISSIONS.dashboard.includes(currentRole);
  });

  signOut(): void {
    this.authService.signOut();
    void this.router.navigate(['/auth/login']);
  }
}
