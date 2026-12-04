import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TokenService } from '../../core/services/token.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="application-shell">
      <aside class="sidebar">
        <a class="brand" routerLink="/dashboard">Eska Management</a>
        <nav aria-label="Main navigation">
          @if (canAccessDashboard()) {
            <a routerLink="/dashboard" routerLinkActive="active-link">Dashboard</a>
          }
          <a routerLink="/profile" routerLinkActive="active-link">My profile</a>
          @if (canManageUsers()) {
            <a routerLink="/users" routerLinkActive="active-link">Users</a>
          }
          @if (isEskaUser()) {
            <a routerLink="/groups" routerLinkActive="active-link">Groups</a>
            <a routerLink="/companies" routerLinkActive="active-link">Companies</a>
            <a routerLink="/reports" routerLinkActive="active-link">Reports</a>
          }
        </nav>
      </aside>

      <main class="page-container">
        <header class="page-header">
          <span>Eska Management System</span>
          <div class="user-actions">
            <span class="user-identity">
              {{ currentUser()?.name }} · {{ currentUser()?.role }}
            </span>
            <button type="button" (click)="signOut()">Sign out</button>
          </div>
        </header>
        <section class="page-content">
          <router-outlet />
        </section>
      </main>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100dvh;
    }

    .application-shell {
      display: grid;
      min-height: 100dvh;
      grid-template-columns: 16rem minmax(0, 1fr);
    }

    .sidebar {
      display: flex;
      flex-direction: column;
      gap: 2rem;
      padding: 1.5rem;
      background: #172554;
      color: #fff;
    }

    .brand {
      color: inherit;
      font-size: 1.125rem;
      font-weight: 700;
      text-decoration: none;
    }

    nav {
      display: grid;
      gap: 0.5rem;
    }

    nav a {
      padding: 0.75rem;
      border-radius: 0.5rem;
      color: inherit;
      text-decoration: none;
    }

    nav a:hover {
      background: rgb(255 255 255 / 12%);
    }

    .page-container {
      min-width: 0;
      background: #f8fafc;
    }

    .page-header {
      min-height: 4rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding-inline: 2rem;
      background: #fff;
      border-bottom: 1px solid #e2e8f0;
      font-weight: 600;
    }

    .user-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
      font-size: 0.875rem;
    }

    .user-identity {
      color: #475569;
    }

    .user-actions button {
      padding: 0.5rem 0.75rem;
      border: 1px solid #cbd5e1;
      border-radius: 0.5rem;
      background: #fff;
      color: #172554;
      cursor: pointer;
    }

    nav a.active-link {
      background: rgb(255 255 255 / 16%);
      font-weight: 600;
    }

    .page-content {
      padding: 2rem;
    }

    @media (max-width: 720px) {
      .application-shell {
        grid-template-columns: 1fr;
      }

      .sidebar {
        gap: 1rem;
      }

      nav {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayout {
  private readonly authService = inject(AuthService);
  private readonly tokenService = inject(TokenService);
  private readonly router = inject(Router);

  readonly currentUser = this.tokenService.currentUser;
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
