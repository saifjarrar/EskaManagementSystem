import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { finalize } from 'rxjs';

import type { UserProfile } from '../../models/user-profile.model';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-profile-overview',
  standalone: true,
  templateUrl: './profile-overview.html',
  styleUrl: './profile-overview.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileOverviewComponent implements OnInit {
  private readonly profileService = inject(ProfileService);

  readonly profile = signal<UserProfile | null>(null);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  readonly roleLabel = computed(() => {
    const userProfile = this.profile();

    if (!userProfile) {
      return 'Unknown';
    }

    if (userProfile.isAdmin) {
      return 'Admin';
    }

    return userProfile.systemUser ? 'System User' : 'Standard User';
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    if (this.isLoading()) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.profileService
      .getCurrentUserProfile()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (profile) => this.profile.set(profile),
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(
            error.error?.message ??
              'Unable to load your profile. Please try again.',
          );
        },
      });
  }
}