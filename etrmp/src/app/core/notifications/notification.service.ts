import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  constructor(private readonly snackBar: MatSnackBar) {}

  success(message: string, action = 'Close', duration = 3000): void {
    this.show(message, action, duration, 'success');
  }

  error(message: string, action = 'Close', duration = 4000): void {
    this.show(message, action, duration, 'error');
  }

  warning(message: string, action = 'Close', duration = 3500): void {
    this.show(message, action, duration, 'warning');
  }

  info(message: string, action = 'Close', duration = 3000): void {
    this.show(message, action, duration, 'info');
  }

  private show(message: string, action: string, duration: number, type: NotificationType): void {
    const config: MatSnackBarConfig = {
      duration,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: [`notification-${type}`]
    };

    this.snackBar.open(message, action, config);
  }
}
