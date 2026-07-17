import { TestBed } from '@angular/core/testing';
import { ErrorHandlerService } from './error-handler.service';
import { ErrorLoggingService } from './error-logging.service';
import { NotificationService } from '../notifications/notification.service';

describe('ErrorHandlerService', () => {
  let service: ErrorHandlerService;
  let notificationService: jasmine.SpyObj<NotificationService>;

  beforeEach(() => {
    const notificationSpy = jasmine.createSpyObj('NotificationService', ['error']);

    TestBed.configureTestingModule({
      providers: [
        ErrorHandlerService,
        { provide: ErrorLoggingService, useValue: jasmine.createSpyObj('ErrorLoggingService', ['logError']) },
        { provide: NotificationService, useValue: notificationSpy }
      ]
    });

    service = TestBed.inject(ErrorHandlerService);
    notificationService = TestBed.inject(NotificationService) as jasmine.SpyObj<NotificationService>;
  });

  it('should create a friendly error message and notify the user', () => {
    service.handleError({ status: 404 }).subscribe({ error: () => undefined });

    expect(notificationService.error).toHaveBeenCalled();
  });
});
