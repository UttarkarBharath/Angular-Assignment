import { Injectable } from '@angular/core';
import { throwError } from 'rxjs';
import { ErrorLoggingService } from './error-logging.service';
import { NotificationService } from '../notifications/notification.service';

@Injectable({ providedIn: 'root' })
export class ErrorHandlerService {
  constructor(
    private readonly loggingService: ErrorLoggingService,
    private readonly notificationService: NotificationService
  ) {}

  handleError(error: unknown) {
    const message = this.getUserFriendlyMessage(error);
    this.loggingService.logError('HttpErrorInterceptor', error);
    this.notificationService.error(message);
    return throwError(() => new Error(message));
  }

  private getUserFriendlyMessage(error: unknown): string {
    if (error instanceof Error && error.message) {
      return error.message;
    }

    if (typeof error === 'object' && error !== null && 'status' in error) {
      const status = Number((error as { status?: number }).status);
      if (status === 400) {
        return 'The request could not be processed.';
      }
      if (status === 401) {
        return 'Your session has expired. Please sign in again.';
      }
      if (status === 404) {
        return 'The requested resource was not found.';
      }
      if (status >= 500) {
        return 'A server error occurred. Please try again later.';
      }
    }

    return 'Something went wrong. Please try again.';
  }
}
