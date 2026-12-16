import { ChangeDetectionStrategy, Component, computed, HostListener, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { TokenService } from '../../services/token.service';
import { ROLE_PERMISSIONS } from '../../../features/auth/models/role-permissions.model';
import { GlyphBackgroundComponent } from '../../../shared/components/glyph-background/glyph-background';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, GlyphBackgroundComponent],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly tokenService = inject(TokenService);

  readonly currentUser = this.tokenService.currentUser;
  readonly isMenuOpen = signal(false);

  toggleMenu(): void {
    this.isMenuOpen.update((isOpen) => !isOpen);
  }

  closeMenu(): void {
    this.isMenuOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  closeMenuOnOutsideClick(event: MouseEvent): void {
    if (!this.isMenuOpen()) return;

    const target = event.target;
    if (target instanceof Element && !target.closest('.sidebar, .menu-toggle')) {
      this.closeMenu();
    }
  }
  readonly currentYear = new Date().getFullYear();

  readonly userInitial = computed(() => {
    const displayName = this.currentUser()?.name.trim();

    return displayName ? displayName.charAt(0).toUpperCase() : 'U';
  });

  readonly canManageUsers = computed(() => {
    const currentRole = this.currentUser()?.role;

    return currentRole !== undefined && ROLE_PERMISSIONS.users.includes(currentRole);
  });

  readonly canManageGroups = computed(() => {
    const currentRole = this.currentUser()?.role;

    return currentRole !== undefined && ROLE_PERMISSIONS.groups.includes(currentRole);
  });

  readonly isEskaUser = computed(() => {
    const currentRole = this.currentUser()?.role;

    return currentRole !== undefined && ROLE_PERMISSIONS.companies.includes(currentRole);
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
