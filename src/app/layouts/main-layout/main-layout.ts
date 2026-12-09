import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { UserRole } from '../../features/auth/models/login-response.model';
import { AuthService } from '../../core/services/auth.service';
import { TokenService } from '../../core/services/token.service';

const USER_MANAGEMENT_ROLES: readonly UserRole[] = ['ESKA', 'Admin'];

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutComponent {}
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

    return currentRole !== undefined && USER_MANAGEMENT_ROLES.includes(currentRole);
  });

  readonly isEskaUser = computed(() => this.currentUser()?.role === 'ESKA');
  readonly canAccessDashboard = computed(() => this.currentUser()?.role !== 'Normal');

  signOut(): void {
    this.authService.signOut();
    void this.router.navigate(['/auth/login']);
  }
}