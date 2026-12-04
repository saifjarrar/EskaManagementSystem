import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <main class="auth-page">
      <mat-card class="auth-card">
        <mat-card-header>
          <mat-card-title>Change password</mat-card-title>
          <mat-card-subtitle>Enter your current password and choose a new one.</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="passwordForm" (ngSubmit)="submit()" class="auth-form">
            <mat-form-field appearance="outline">
              <mat-label>Email address</mat-label>
              <input matInput type="email" formControlName="email" autocomplete="username" />
              @if (passwordForm.controls.email.hasError('required')) {
                <mat-error>Email is required.</mat-error>
              } @else if (passwordForm.controls.email.hasError('email')) {
                <mat-error>Enter a valid email address.</mat-error>
              }
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Current password</mat-label>
              <input matInput type="password" formControlName="currentPassword" autocomplete="current-password" />
              @if (passwordForm.controls.currentPassword.hasError('required')) {
                <mat-error>Current password is required.</mat-error>
              }
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>New password</mat-label>
              <input matInput type="password" formControlName="newPassword" autocomplete="new-password" />
              @if (passwordForm.controls.newPassword.hasError('minlength')) {
                <mat-error>Password must contain at least 8 characters.</mat-error>
              } @else if (passwordForm.controls.newPassword.hasError('maxlength')) {
                <mat-error>Password cannot exceed 20 characters.</mat-error>
              }
            </mat-form-field>
            @if (errorMessage()) {
              <p class="error-message" role="alert">{{ errorMessage() }}</p>
            }
            @if (successMessage()) {
              <p class="success-message" role="status">{{ successMessage() }}</p>
            }
            <button mat-flat-button color="primary" type="submit" [disabled]="passwordForm.invalid || isSubmitting()">
              @if (isSubmitting()) {
                <mat-spinner diameter="20" />
              } @else {
                Update password
              }
            </button>
            <a routerLink="/auth/login">Back to sign in</a>
          </form>
        </mat-card-content>
      </mat-card>
    </main>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; }
    .auth-page { display: grid; min-height: 100dvh; place-items: center; padding: 1.5rem; background: #f4f6fb; }
    .auth-card { width: min(100%, 30rem); padding: 1.5rem; border-radius: 1rem; }
    .auth-form { display: grid; gap: 1rem; margin-top: 1.5rem; }
    .auth-form button { min-height: 3rem; }
    .auth-form a { justify-self: center; }
    .error-message { margin: 0; color: #b3261e; }
    .success-message { margin: 0; color: #146c2e; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangePassword {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly isSubmitting = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  readonly passwordForm = this.formBuilder.nonNullable.group({
    email: [
      this.route.snapshot.queryParamMap.get('email') ?? '',
      [Validators.required, Validators.email, Validators.maxLength(254)],
    ],
    currentPassword: ['', [Validators.required, Validators.maxLength(20)]],
    newPassword: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(20)]],
  });

  submit(): void {
    if (this.passwordForm.invalid || this.isSubmitting()) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');
    this.isSubmitting.set(true);

    this.authService
      .changePassword(this.passwordForm.getRawValue())
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (response) => {
          this.successMessage.set(response.message);
          this.passwordForm.controls.currentPassword.reset();
          this.passwordForm.controls.newPassword.reset();
          setTimeout(() => void this.router.navigate(['/auth/login']), 1200);
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(
            error.error?.message ?? 'Unable to change password. Please verify your details.',
          );
        },
      });
  }
}
