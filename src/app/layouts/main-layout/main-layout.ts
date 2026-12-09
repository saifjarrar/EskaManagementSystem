import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TokenService } from '../../core/services/token.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayout {
  private readonly authService = inject(AuthService);
  private readonly tokenService = inject(TokenService);
  private readonly router = inject(Router);

  readonly currentUser = this.tokenService.currentUser;
  readonly currentYear = new Date().getFullYear();
  readonly userInitial = computed(() => {
    const name = this.currentUser()?.name?.trim();
    return name ? name.charAt(0).toUpperCase() : 'U';
  });

  readonly canManageUsers = computed(() => {
    const role = this.currentUser()?.role;
    return role === 'ESKA' || role === 'Admin';
  });

  readonly isEskaUser = computed(() => this.currentUser()?.role === 'ESKA');
  readonly canAccessDashboard = computed(() => this.currentUser()?.role !== 'Normal');

  signOut(): void {
    this.authService.signOut();
    void this.router.navigate(['/auth/login']);
  }
}
