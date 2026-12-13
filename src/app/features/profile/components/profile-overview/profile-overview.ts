import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import type { ChangePasswordRequest } from '../../models/change-password-request.model';
import type { UserProfile } from '../../models/user-profile.model';
import type { UpdateMyProfileRequest } from '../../models/update-my-profile.model';
import { ProfileService, type MyGroupSummary } from '../../services/profile.service';

@Component({
  selector: 'app-profile-overview',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './profile-overview.html',
  styleUrl: './profile-overview.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileOverviewComponent implements OnInit {
  private readonly profileService = inject(ProfileService);

  readonly profile = signal<UserProfile | null>(null);
  readonly myGroups = signal<MyGroupSummary[]>([]);
  readonly isLoadingGroups = signal(false);
  readonly groupsError = signal('');
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');
  readonly currentPassword = signal('');
  readonly newPassword = signal('');
  readonly confirmPassword = signal('');
  readonly isChangingPassword = signal(false);
  readonly passwordError = signal('');
  readonly passwordSuccess = signal('');
  readonly editableName = signal('');
  readonly editablePhoneNumber = signal('');
  readonly isUpdatingProfile = signal(false);
  readonly profileUpdateError = signal('');
  readonly profileUpdateSuccess = signal('');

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
        next: (profile) => {
          this.profile.set(profile);
          this.loadMyGroups();
          this.editableName.set(profile.name);
          this.editablePhoneNumber.set(profile.phoneNumber ?? '');
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(
            error.error?.message ??
              'Unable to load your profile. Please try again.',
          );
        },
      });
  }

  private loadMyGroups(): void {
    this.isLoadingGroups.set(true);
    this.groupsError.set('');
    this.profileService
      .getMyGroups()
      .pipe(finalize(() => this.isLoadingGroups.set(false)))
      .subscribe({
        next: result => this.myGroups.set(result.groups ?? []),
        error: (error: HttpErrorResponse) => this.groupsError.set(
          error.error?.message ?? 'Unable to load your group memberships.',
        ),
      });
  }

  submitProfileUpdate(): void {
    const userProfile = this.profile();
    const name = this.editableName().trim();

    if (!userProfile || this.isUpdatingProfile()) {
      return;
    }

    if (!name) {
      this.profileUpdateError.set('Name is required.');
      this.profileUpdateSuccess.set('');
      return;
    }

    const request: UpdateMyProfileRequest = {
      name,
      phoneNumber: this.editablePhoneNumber().trim() || null,
    };

    this.isUpdatingProfile.set(true);
    this.profileUpdateError.set('');
    this.profileUpdateSuccess.set('');

    this.profileService
      .updateMyProfile(request)
      .pipe(finalize(() => this.isUpdatingProfile.set(false)))
      .subscribe({
        next: (profile) => {
          this.profile.set(profile);
          this.editableName.set(profile.name);
          this.editablePhoneNumber.set(profile.phoneNumber ?? '');
          this.profileUpdateSuccess.set('Profile updated successfully.');
        },
        error: (error: HttpErrorResponse) => {
          this.profileUpdateError.set(
            error.error?.message ??
              'Unable to update your profile. Please try again.',
          );
        },
      });
  }
  submitPasswordChange(): void {
    const userProfile = this.profile();

    if (!userProfile || this.isChangingPassword()) {
      return;
    }

    if (this.newPassword() !== this.confirmPassword()) {
      this.passwordError.set('New password and confirmation do not match.');
      this.passwordSuccess.set('');
      return;
    }

    if (this.newPassword().length < 8 || this.newPassword().length > 20) {
      this.passwordError.set('Password must be between 8 and 20 characters.');
      this.passwordSuccess.set('');
      return;
    }

    const request: ChangePasswordRequest = {
      currentPassword: this.currentPassword(),
      newPassword: this.newPassword(),
    };

    this.isChangingPassword.set(true);
    this.passwordError.set('');
    this.passwordSuccess.set('');

    this.profileService
      .changePassword(request)
      .pipe(finalize(() => this.isChangingPassword.set(false)))
      .subscribe({
        next: (response) => {
          this.passwordSuccess.set(
            response.message || 'Password changed successfully.',
          );
          this.resetPasswordFields();
        },
        error: (error: HttpErrorResponse) => {
          this.passwordError.set(
            error.error?.message ??
              'Unable to change password. Check your current password and try again.',
          );
        },
      });
  }

  private resetPasswordFields(): void {
    this.currentPassword.set('');
    this.newPassword.set('');
    this.confirmPassword.set('');
  }
}