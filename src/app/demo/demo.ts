import { ChangeDetectionStrategy, Component, inject, ViewEncapsulation } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TokenService } from '../core/services/token.service';
import type { UserRole } from '../features/auth/models/login-response.model';

const roleKey = 'eska.preview.role';
export function previewRole(): UserRole {
  const role = sessionStorage.getItem(roleKey);
  return role === 'Admin' || role === 'Normal' ? role : 'ESKA';
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './demo.html',
  styleUrl: './demo.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoComponent {
  readonly role = inject(TokenService).currentUser()!.role;
  readonly roles: readonly UserRole[] = ['ESKA', 'Admin', 'Normal'];

  switchRole(role: UserRole) {
    if (this.role === role) return;
    sessionStorage.setItem(roleKey, role);
    history.replaceState(null, '', document.baseURI);
    location.reload();
  }
}
