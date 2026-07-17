import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ErrorLoggingService {
  logError(context: string, error: unknown): void {
    const message = this.extractMessage(error);
    console.error(`[${context}]`, message, error);
  }

  private extractMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }

    if (typeof error === 'string') {
      return error;
    }

    return 'An unexpected error occurred.';
  }
}
