import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-login',
  standalone: true,
  template: `
    <main class="login-page">
      <h1>Sign in to Eska</h1>
      <p>Authentication form will be implemented in the next step.</p>
    </main>
  `,
  styles: `
    .login-page {
      display: grid;
      min-height: 100dvh;
      place-content: center;
      gap: 0.75rem;
      padding: 2rem;
      text-align: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {}
