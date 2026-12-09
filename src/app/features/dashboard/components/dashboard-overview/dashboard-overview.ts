import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TokenService } from '../../../../core/services/token.service';

@Component({
  selector: 'app-dashboard-overview',
  standalone: true,
  imports: [RouterLink],
  template: '<main class="dashboard"><section class="welcome-panel"><div><p class="eyebrow">ESKA MANAGEMENT SYSTEM</p><h1>Welcome back, {{ displayName() }}</h1><p class="welcome-copy">Manage your workspace, keep information organized, and access the tools available to your account.</p></div><div class="role-chip"><span class="role-dot"></span>{{ roleLabel() }}</div></section><section class="section-heading"><div><h2>Your workspace</h2><p>Choose an area to get started.</p></div></section><section class="workspace-grid" aria-label="Workspace shortcuts">@for (item of workspaceItems(); track item.route) {<a class="workspace-card" [routerLink]="item.route"><span class="card-icon" aria-hidden="true">{{ item.icon }}</span><span class="card-content"><strong>{{ item.title }}</strong><span>{{ item.description }}</span></span><span class="card-arrow" aria-hidden="true">↗</span></a>}</section><section class="help-panel"><div class="help-mark" aria-hidden="true">i</div><div><h2>Need to update your account?</h2><p>You can review your personal details and change your password from your profile.</p></div><a routerLink="/profile">View profile <span aria-hidden="true">→</span></a></section></main>',
  styles: `
    :host { display: block; }
    .dashboard { width: min(100%, 76rem); margin-inline: auto; display: grid; gap: 2rem; }
    .welcome-panel { display: flex; align-items: flex-end; justify-content: space-between; gap: 1.5rem; padding: clamp(1.5rem, 4vw, 2.75rem); border-radius: 1.25rem; color: #fff; background: linear-gradient(115deg, #172554 0%, #1e40af 62%, #2563eb 100%); box-shadow: 0 1rem 2.5rem rgb(30 64 175 / 16%); }
    .eyebrow { margin: 0 0 .9rem; color: #bfdbfe; font-size: .7rem; font-weight: 700; letter-spacing: .14em; }
    h1 { margin: 0; font-size: clamp(1.65rem, 4vw, 2.35rem); line-height: 1.2; letter-spacing: -.04em; }
    .welcome-copy { max-width: 38rem; margin: .9rem 0 0; color: #dbeafe; line-height: 1.7; }
    .role-chip { display: inline-flex; flex: 0 0 auto; align-items: center; gap: .55rem; padding: .6rem .85rem; border: 1px solid rgb(255 255 255 / 25%); border-radius: 999px; background: rgb(255 255 255 / 12%); font-size: .8rem; font-weight: 600; }
    .role-dot { width: .45rem; height: .45rem; border-radius: 50%; background: #86efac; }
    .section-heading h2, .help-panel h2 { margin: 0; color: #172554; font-size: 1.15rem; }
    .section-heading p, .help-panel p { margin: .4rem 0 0; color: #64748b; font-size: .9rem; line-height: 1.6; }
    .workspace-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: 1rem; }
    .workspace-card { position: relative; display: flex; min-height: 10rem; align-items: flex-start; gap: 1rem; padding: 1.35rem; border: 1px solid #e2e8f0; border-radius: 1rem; background: #fff; color: inherit; text-decoration: none; transition: border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease; }
    .workspace-card:hover { transform: translateY(-2px); border-color: #93c5fd; box-shadow: 0 .75rem 1.75rem rgb(15 23 42 / 7%); }
    .workspace-card:focus-visible, .help-panel a:focus-visible { outline: 3px solid #60a5fa; outline-offset: 3px; }
    .card-icon { display: grid; width: 2.8rem; height: 2.8rem; flex: 0 0 auto; place-items: center; border-radius: .85rem; background: #eff6ff; font-size: 1.25rem; }
    .card-content { display: grid; gap: .45rem; padding-top: .2rem; }
    .card-content strong { color: #172554; font-size: .98rem; }
    .card-content span { color: #64748b; font-size: .84rem; line-height: 1.55; }
    .card-arrow { margin-left: auto; color: #64748b; font-size: 1.1rem; }
    .help-panel { display: flex; align-items: center; gap: 1rem; padding: 1.25rem 1.4rem; border: 1px solid #dbeafe; border-radius: 1rem; background: #f8fbff; }
    .help-mark { display: grid; width: 2.4rem; height: 2.4rem; flex: 0 0 auto; place-items: center; border-radius: 50%; background: #dbeafe; color: #1d4ed8; font-family: Georgia, serif; font-size: 1.2rem; font-weight: 700; }
    .help-panel > div:nth-child(2) { flex: 1; }
    .help-panel a { flex: 0 0 auto; color: #1d4ed8; font-size: .88rem; font-weight: 700; text-decoration: none; }
    @media (max-width: 640px) { .welcome-panel { align-items: flex-start; flex-direction: column; } .help-panel { align-items: flex-start; flex-wrap: wrap; } .help-panel a { margin-left: 3.4rem; } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardOverview {
  private readonly tokenService = inject(TokenService);
  private readonly user = this.tokenService.currentUser;

  readonly displayName = computed(() => this.user()?.name?.trim() || 'there');
  readonly roleLabel = computed(() => this.user()?.role ?? 'User');

  readonly workspaceItems = computed(() => {
    const role = this.user()?.role;
    const items = [
      { title: 'Users', description: 'View and manage the people in your organization.', icon: '👥', route: '/users', roles: ['ESKA', 'Admin'] },
      { title: 'Groups', description: 'Organize users into groups and manage memberships.', icon: '◫', route: '/groups', roles: ['ESKA'] },
      { title: 'Companies', description: 'Manage the companies registered in the system.', icon: '▦', route: '/companies', roles: ['ESKA'] },
      { title: 'Reports', description: 'Review system reports and management information.', icon: '▤', route: '/reports', roles: ['ESKA'] },
    ];
    return items.filter((item) => role && item.roles.includes(role));
  });
}
