import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-dashboard-overview',
  standalone: true,
  template: `
    <section class="dashboard">
      <h1>Dashboard</h1>
      <p>Welcome to Eska Management System.</p>
    </section>
  `,
  styles: `
    .dashboard {
      display: grid;
      gap: 0.75rem;
    }

    h1,
    p {
      margin: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardOverview {}
