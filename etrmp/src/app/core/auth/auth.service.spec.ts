import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { NotificationService } from '../notifications/notification.service';

describe('AuthService', () => {
  let service: AuthService;
  let notificationService: jasmine.SpyObj<NotificationService>;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();

    const notificationSpy = jasmine.createSpyObj('NotificationService', ['success', 'warning', 'info', 'error']);

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: NotificationService, useValue: notificationSpy }
      ]
    });

    service = TestBed.inject(AuthService);
    notificationService = TestBed.inject(NotificationService) as jasmine.SpyObj<NotificationService>;
  });

  it('should log in a known user', () => {
    const user = service.login('admin@example.com', 'admin123', false);

    expect(user?.email).toBe('admin@example.com');
    expect(service.isAuthenticated()).toBeTrue();
    expect(notificationService.success).toHaveBeenCalled();
  });

  it('should reject invalid credentials', () => {
    const user = service.login('unknown@example.com', 'pass', false);

    expect(user).toBeNull();
    expect(service.getCurrentUser()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('should request password reset for an existing email', () => {
    const reset = service.requestPasswordReset('manager@example.com');

    expect(reset).toBeTrue();
    expect(notificationService.info).toHaveBeenCalled();
  });

  it('should logout and clear state', () => {
    service.login('member@example.com', 'member123', false);
    service.logout();

    expect(service.isAuthenticated()).toBeFalse();
    expect(service.getCurrentUser()).toBeNull();
  });
});
