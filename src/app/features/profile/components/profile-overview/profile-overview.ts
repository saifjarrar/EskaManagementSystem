import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { ProfileService } from '../../services/profile.service';
import { UserProfile } from '../../models/user-profile.model';

@Component({
  selector: 'app-profile-overview',
  standalone: true,
  imports: [MatCardModule],
  template: `
    <section class="profile-page">
      <header class="page-heading">
        <h1>My profile</h1>
        <p>View your account information.</p>
      </header>

      @if (isLoading()) {
        <p role="status">Loading profile...</p>
      } @else if (errorMessage()) {
        <p class="error-message" role="alert">{{ errorMessage() }}</p>
      } @else if (profile(); as userProfile) {
        <mat-card class="profile-card">
          <mat-card-content>
            <dl class="profile-details">
              <div>
                <dt>Name</dt>
                <dd>{{ userProfile.name }}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{{ userProfile.email }}</dd>
              </div>
              <div>
                <dt>Phone number</dt>
                <dd>{{ userProfile.phoneNumber || 'Not provided' }}</dd>
              </div>
              <div>
                <dt>Company</dt>
                <dd>{{ userProfile.companyName || 'Not assigned' }}</dd>
              </div>
              <div>
                <dt>Account status</dt>
                <dd>{{ userProfile.isActive ? 'Active' : 'Inactive' }}</dd>
              </div>
            </dl>
          </mat-card-content>
        </mat-card>
      }
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .page-heading {
      margin-bottom: 1.5rem;
    }

    .page-heading h1 {
      margin: 0 0 0.5rem;
    }

    .page-heading p {
      margin: 0;
      color: #64748b;
    }

    .profile-card {
      max-width: 48rem;
    }

    .profile-details {
      display: grid;
      gap: 1.25rem;
      margin: 0;
    }

    .profile-details div {
      display: grid;
      gap: 0.25rem;
    }

    .profile-details dt {
      color: #64748b;
      font-size: 0.875rem;
    }

    .profile-details dd {
      margin: 0;
      font-weight: 500;
    }

    .error-message {
      color: #b3261e;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileOverview {
  private readonly profileService = inject(ProfileService);

  readonly profile = signal<UserProfile | null>(null);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  constructor() {
    this.loadProfile();
  }

  private loadProfile(): void {
    this.profileService
      .getMyProfile()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (profile) => this.profile.set(profile),
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(
            error.error?.message ?? 'Unable to load your profile. Please try again.',
          );
        },
      });
  }
}
