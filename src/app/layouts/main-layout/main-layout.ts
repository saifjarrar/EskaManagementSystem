import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `
    <div class="application-shell">
      <aside class="sidebar">
        <a class="brand" routerLink="/dashboard">Eska Management</a>
        <nav aria-label="Main navigation">
          <a routerLink="/dashboard">Dashboard</a>
          <a routerLink="/users">Users</a>
          <a routerLink="/groups">Groups</a>
          <a routerLink="/companies">Companies</a>
          <a routerLink="/reports">Reports</a>
        </nav>
      </aside>

      <main class="page-container">
        <header class="page-header">
          <span>Eska Management System</span>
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
      padding-inline: 2rem;
      background: #fff;
      border-bottom: 1px solid #e2e8f0;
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
export class MainLayout {}
