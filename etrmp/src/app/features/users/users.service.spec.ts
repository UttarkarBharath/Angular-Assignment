import { TestBed } from '@angular/core/testing';
import { UsersService } from './users.service';
import { NotificationService } from '../../core/notifications/notification.service';
import { User } from './user.model';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UsersService, { provide: NotificationService, useValue: jasmine.createSpyObj('NotificationService', ['success', 'info', 'warning']) }]
    });
    service = TestBed.inject(UsersService);
  });

  it('should load users and expose filtered results', () => {
    service.loadUsers().subscribe();
    service.setFilters({ search: 'alex', role: '', status: '' });

    service.filteredUsers$.subscribe((users: User[]) => {
      expect(users.some((user: User) => user.name === 'Alex Chen')).toBeTrue();
    });
  });

  it('should create a user and update state', () => {
    const newUser: User = { id: 0, name: 'Test User', email: 'test@example.com', role: 'Team Member', department: 'QA', status: 'Active' };

    service.createUser(newUser).subscribe();

    service.users$.subscribe((users: User[]) => {
      expect(users.some((user: User) => user.email === 'test@example.com')).toBeTrue();
    });
  });
});
