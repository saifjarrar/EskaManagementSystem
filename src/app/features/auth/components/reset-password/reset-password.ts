import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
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
          <mat-card-title>Reset password</mat-card-title>
          <mat-card-subtitle>
            Enter the six-digit code sent to your email.
          </mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="resetForm" (ngSubmit)="submit()" class="auth-form">
            <mat-form-field appearance="outline">
              <mat-label>Email address</mat-label>
              <input
                matInput
                type="email"
                formControlName="email"
                autocomplete="email"
              />
              @if (resetForm.controls.email.hasError('required')) {
                <mat-error>Email is required.</mat-error>
              } @else if (resetForm.controls.email.hasError('email')) {
                <mat-error>Enter a valid email address.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Verification code</mat-label>
              <input
                matInput
                formControlName="code"
                inputmode="numeric"
                maxlength="6"
                autocomplete="one-time-code"
              />
              @if (resetForm.controls.code.hasError('pattern')) {
                <mat-error>Enter the six-digit verification code.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>New password</mat-label>
              <input
                matInput
                type="password"
                formControlName="newPassword"
                autocomplete="new-password"
              />
              @if (resetForm.controls.newPassword.hasError('minlength')) {
                <mat-error>Password must contain at least 8 characters.</mat-error>
              } @else if (resetForm.controls.newPassword.hasError('maxlength')) {
                <mat-error>Password cannot exceed 20 characters.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Confirm new password</mat-label>
              <input
                matInput
                type="password"
                formControlName="confirmPassword"
                autocomplete="new-password"
              />
            </mat-form-field>

            @if (errorMessage()) {
              <p class="error-message" role="alert">{{ errorMessage() }}</p>
            }

            @if (successMessage()) {
              <p role="status">{{ successMessage() }}</p>
            }

            <button
              mat-flat-button
              color="primary"
              type="submit"
              [disabled]="resetForm.invalid || isSubmitting()"
            >
              @if (isSubmitting()) {
                <mat-spinner diameter="20" />
              } @else {
                Reset password
              }
            </button>

            <a routerLink="/auth/login">Back to sign in</a>
          </form>
        </mat-card-content>
      </mat-card>
    </main>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100dvh;
    }

    .auth-page {
      display: grid;
      min-height: 100dvh;
      place-items: center;
      padding: 1.5rem;
      background: #f4f6fb;
    }

    .auth-card {
      width: min(100%, 30rem);
      padding: 1.5rem;
      border-radius: 1rem;
    }

    .auth-form {
      display: grid;
      gap: 1rem;
      margin-top: 1.5rem;
    }

    .auth-form button {
      min-height: 3rem;
    }

    .auth-form a {
      justify-self: center;
    }

    .error-message {
      margin: 0;
      color: #b3261e;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPassword {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  readonly isSubmitting = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  readonly resetForm = this.formBuilder.nonNullable.group({
    email: [
      this.route.snapshot.queryParamMap.get('email') ?? '',
      [Validators.required, Validators.email, Validators.maxLength(254)],
    ],
    code: ['', [Validators.required, Validators.pattern(/^\\d{6}$/)]],
    newPassword: [
      '',
      [Validators.required, Validators.minLength(8), Validators.maxLength(20)],
    ],
    confirmPassword: ['', [Validators.required]],
  });

  submit(): void {
    if (this.resetForm.invalid || this.isSubmitting()) {
      this.resetForm.markAllAsTouched();
      return;
    }

    const request = this.resetForm.getRawValue();
    if (request.newPassword !== request.confirmPassword) {
      this.errorMessage.set('The passwords do not match.');
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');
    this.isSubmitting.set(true);

    this.authService
      .resetPassword(request)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (response) => this.successMessage.set(response.message),
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(
            error.error?.message ??
              'Unable to reset password. Please check the code and try again.',
          );
        },
      });
  }
}
