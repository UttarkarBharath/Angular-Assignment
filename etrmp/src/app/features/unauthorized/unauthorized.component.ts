import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [RouterLink, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <div class="unauthorized-shell">
      <mat-card class="unauthorized-card">
        <mat-icon color="warn">block</mat-icon>
        <h2>Access denied</h2>
        <p>You do not have permission to view this page.</p>
        <button mat-raised-button color="primary" routerLink="/">Go to dashboard</button>
      </mat-card>
    </div>
  `,
  styles: [
    `.unauthorized-shell { min-height: 80vh; display: grid; place-items: center; }`,
    `.unauthorized-card { text-align: center; padding: 32px; max-width: 420px; }`,
    `mat-icon { font-size: 48px; width: 48px; height: 48px; margin-bottom: 12px; }`
  ]
})
export class UnauthorizedComponent {}
