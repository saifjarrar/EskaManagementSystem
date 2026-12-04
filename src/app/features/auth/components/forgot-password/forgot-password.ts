import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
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
          <mat-card-title>Forgot password</mat-card-title>
          <mat-card-subtitle>
            We will send a verification code if the account exists.
          </mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="requestForm" (ngSubmit)="submit()" class="auth-form">
            <mat-form-field appearance="outline">
              <mat-label>Email address</mat-label>
              <input
                matInput
                type="email"
                formControlName="email"
                autocomplete="email"
              />
              @if (requestForm.controls.email.hasError('required')) {
                <mat-error>Email is required.</mat-error>
              } @else if (requestForm.controls.email.hasError('email')) {
                <mat-error>Enter a valid email address.</mat-error>
              }
            </mat-form-field>

            @if (errorMessage()) {
              <p class="error-message" role="alert">{{ errorMessage() }}</p>
            }

            @if (successMessage()) {
              <p role="status">{{ successMessage() }}</p>
              <a
                [routerLink]="['/auth/reset-password']"
                [queryParams]="{ email: requestForm.controls.email.value }"
              >
                Continue to password reset
              </a>
            }

            <button
              mat-flat-button
              color="primary"
              type="submit"
              [disabled]="requestForm.invalid || isSubmitting()"
            >
              @if (isSubmitting()) {
                <mat-spinner diameter="20" />
              } @else {
                Send verification code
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
export class ForgotPassword {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);

  readonly isSubmitting = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  readonly requestForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
  });

  submit(): void {
    if (this.requestForm.invalid || this.isSubmitting()) {
      this.requestForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');
    this.isSubmitting.set(true);

    this.authService
      .requestPasswordReset(this.requestForm.getRawValue())
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (response) => this.successMessage.set(response.message),
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(
            error.error?.message ??
              'Unable to request a password reset. Please try again.',
          );
        },
      });
  }
}
