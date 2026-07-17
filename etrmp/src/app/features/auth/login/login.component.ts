import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/auth/auth.service';
import { MatFormFieldModule } from '@angular/material/form-field';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatCardModule, MatButtonModule, MatInputModule, MatCheckboxModule, MatIconModule, MatFormFieldModule],
  template: `
    <div class="auth-shell">
      <div class="auth-panel">
        <div class="auth-hero">
          <div class="hero-badge">ETRMP</div>
          <h1>Run your operations with clarity.</h1>
          <p>Secure sign-in for project leaders, resource managers, and operations teams.</p>
          <ul>
            <li>Unified task visibility</li>
            <li>Real-time team coordination</li>
            <li>Role-aware access for every workspace</li>
          </ul>
        </div>

        <mat-card class="auth-card">
          <div class="card-head">
            <div class="card-icon"><mat-icon>lock_open</mat-icon></div>
            <div>
              <h2>Welcome back</h2>
              <p>Sign in to continue to your workspace.</p>
            </div>
          </div>

          <form [formGroup]="loginForm" (ngSubmit)="submit()" class="auth-form">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <mat-icon matPrefix>mail_outline</mat-icon>
              <input matInput formControlName="email" placeholder="you@example.com" autocomplete="email" />
              <mat-error *ngIf="loginForm.get('email')?.hasError('required')">Email is required.</mat-error>
              <mat-error *ngIf="loginForm.get('email')?.hasError('email')">Enter a valid email.</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <mat-icon matPrefix>lock_outline</mat-icon>
              <input matInput type="password" formControlName="password" autocomplete="current-password" />
              <mat-error *ngIf="loginForm.get('password')?.hasError('required')">Password is required.</mat-error>
              <mat-error *ngIf="loginForm.get('password')?.hasError('minlength')">Password must be at least 6 characters.</mat-error>
            </mat-form-field>

            <div class="auth-actions">
              <mat-checkbox formControlName="rememberMe">Keep me signed in</mat-checkbox>
              <a class="auth-link" routerLink="/auth/forgot-password">Forgot password?</a>
            </div>

            <button mat-flat-button color="primary" class="submit-btn" type="submit" [disabled]="loginForm.invalid">
              <mat-icon>login</mat-icon>
              <span>Sign in</span>
            </button>

            <div class="divider"><span>Demo access</span></div>
            <p class="hint">Try admin&#64;example.com, manager&#64;example.com, or member&#64;example.com with the role-based password.</p>
          </form>
        </mat-card>
      </div>
    </div>
  `,
  styles: [
    `:host { display: block; }`,
    
    `.auth-shell { min-height: 100vh; display: grid; place-items: center; background: linear-gradient(135deg, #07111f 0%, #172554 45%, #312e81 100%); padding: 24px; }`,
    `.auth-panel { width: min(100%, 1120px); display: grid; grid-template-columns: 1.05fr 0.95fr; border-radius: 32px; overflow: hidden; box-shadow: 0 30px 90px rgba(2, 6, 23, 0.35); background: #ffffff; }`,
    `.auth-hero { padding: 52px 44px; background: linear-gradient(145deg, #f8fafc 0%, #eef2ff 100%); display: flex; flex-direction: column; justify-content: center; position: relative; }`,
    `.auth-hero::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at top right, rgba(59, 130, 246, 0.16), transparent 40%); pointer-events: none; }`,
    `.hero-badge { position: relative; z-index: 1; display: inline-flex; align-items: center; width: fit-content; padding: 8px 14px; border-radius: 999px; background: rgba(63, 81, 181, 0.13); color: #3f51b5; font-weight: 700; margin-bottom: 20px; letter-spacing: 0.06em; text-transform: uppercase; font-size: 0.8rem; }`,
    `.auth-hero h1 { position: relative; z-index: 1; margin: 0 0 12px; font-size: 2.1rem; line-height: 1.2; color: #0f172a; }`,
    `.auth-hero p { position: relative; z-index: 1; margin: 0 0 20px; color: #475569; font-size: 1rem; line-height: 1.7; max-width: 520px; }`,
    `.auth-hero ul { position: relative; z-index: 1; margin: 0; padding-left: 18px; color: #334155; display: flex; flex-direction: column; gap: 8px; }`,
    `.auth-card { padding: 42px 38px; border-radius: 0; box-shadow: none; border: none; }`,
    `.card-head { display: flex; align-items: center; gap: 14px; margin-bottom: 24px; }`,
    `.card-icon { display: grid; place-items: center; width: 52px; height: 52px; border-radius: 16px; background: linear-gradient(135deg, #3f51b5, #5c6bc0); color: white; box-shadow: 0 12px 28px rgba(63, 81, 181, 0.25); }`,
    `.card-head h2 { margin: 0 0 4px; font-size: 1.5rem; color: #0f172a; }`,
    `.card-head p { margin: 0; color: #64748b; }`,
    `.auth-form { display: flex; flex-direction: column; gap: 8px; }`,
    `.full-width { width: 100%; }`,
    `.auth-actions { display: flex; justify-content: space-between; align-items: center; margin: 8px 0 14px; gap: 10px; flex-wrap: wrap; }`,
    `.auth-link { color: #3f51b5; text-decoration: none; font-weight: 600; }`,
    `.submit-btn { min-height: 50px; border-radius: 999px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 0 22px; margin-top: 6px; box-shadow: 0 12px 24px rgba(63, 81, 181, 0.22); }`,
    `.divider { display: flex; align-items: center; margin: 20px 0 8px; color: #94a3b8; }`,
    `.divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: #e2e8f0; }`,
    `.divider span { padding: 0 10px; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.08em; }`,
    `.hint { margin: 0; font-size: 0.92rem; color: #64748b; line-height: 1.65; text-align: center; }`,
    `@media (max-width: 900px) { .auth-panel { grid-template-columns: 1fr; } .auth-hero { padding: 32px 24px; } .auth-card { padding: 30px 24px; } }`,
    `@media (max-width: 480px) { .auth-shell { padding: 14px; } .auth-actions { flex-direction: column; align-items: flex-start; } .auth-hero h1 { font-size: 1.7rem; } }`
  ]
})
export class LoginComponent {
  loginForm: FormGroup;

  constructor(private readonly fb: FormBuilder, private readonly authService: AuthService, private readonly router: Router) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  submit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password, rememberMe } = this.loginForm.value;
    const user = this.authService.login(email, password, rememberMe);

    if (user) {
      this.router.navigate(['/']);
    } else {
      this.loginForm.setErrors({ invalidCredentials: true });
    }
  }
}
