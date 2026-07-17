import { ErrorHandler, Injectable } from '@angular/core';
import { ErrorLoggingService } from './error-logging.service';
import { NotificationService } from '../notifications/notification.service';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  constructor(
    private readonly loggingService: ErrorLoggingService,
    private readonly notificationService: NotificationService
  ) {}

  handleError(error: unknown): void {
    this.loggingService.logError('GlobalErrorHandler', error);
    const message = this.getUserFriendlyMessage(error);
    this.notificationService.error(message);
    console.error(error);
  }

  private getUserFriendlyMessage(error: unknown): string {
    if (error instanceof Error && error.message) {
      return error.message;
    }

    return 'Something went wrong. Please try again.';
  }
}
