import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatCardModule, MatButtonModule, MatInputModule, MatIconModule],
  template: `
    <div class="auth-shell">
      <mat-card class="auth-card">
        <div class="auth-header">
          <mat-icon color="primary">vpn_key</mat-icon>
          <h2>Forgot password?</h2>
          <p>Enter your email and we will help you reset access.</p>
        </div>

        <form [formGroup]="forgotForm" (ngSubmit)="submit()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Email</mat-label>
            <input matInput formControlName="email" placeholder="you@example.com" />
            <mat-error *ngIf="forgotForm.get('email')?.hasError('required')">Email is required.</mat-error>
            <mat-error *ngIf="forgotForm.get('email')?.hasError('email')">Enter a valid email.</mat-error>
          </mat-form-field>

          <button mat-raised-button color="primary" class="full-width submit-btn" type="submit" [disabled]="forgotForm.invalid">
            Send reset link
          </button>
        </form>

        <div class="auth-links">
          <a routerLink="/auth/login">Back to login</a>
        </div>
      </mat-card>
    </div>
  `,
  styles: [
    `.auth-shell { min-height: 100vh; display: grid; place-items: center; background: linear-gradient(135deg, #eef2ff 0%, #f8fafc 100%); padding: 24px; }`,
    `.auth-card { width: min(100%, 460px); padding: 28px; border-radius: 20px; box-shadow: 0 20px 50px rgba(15, 23, 42, 0.12); }`,
    `.auth-header { text-align: center; margin-bottom: 18px; }`,
    `.auth-header h2 { margin: 8px 0 4px; font-size: 1.4rem; }`,
    `.auth-header p { margin: 0; color: var(--app-muted); }`,
    `.full-width { width: 100%; }`,
    `.submit-btn { margin-top: 14px; min-height: 44px; }`,
    `.auth-links { margin-top: 16px; text-align: center; }`
  ]
})
export class ForgotPasswordComponent {
  forgotForm: FormGroup;

  constructor(private readonly fb: FormBuilder, private readonly authService: AuthService) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  submit(): void {
    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    const { email } = this.forgotForm.value;
    this.authService.requestPasswordReset(email);
    this.forgotForm.reset();
  }
}
