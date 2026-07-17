import { Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, of } from 'rxjs';
import { catchError, delay, map, shareReplay, tap } from 'rxjs/operators';
import { User } from './user.model';
import { NotificationService } from '../../core/notifications/notification.service';

export interface UserFilters {
  search: string;
  role: string;
  status: string;
}

export interface UsersState {
  users: User[];
  filters: UserFilters;
  loading: boolean;
  error: string | null;
  selectedUserId: number | null;
}

export interface LoadUsersAction {
  type: 'load-users';
}

export interface SetFiltersAction {
  type: 'set-filters';
  filters: UserFilters;
}

export interface SelectUserAction {
  type: 'select-user';
  userId: number;
}

export interface CreateUserAction {
  type: 'create-user';
  user: User;
}

export interface UpdateUserAction {
  type: 'update-user';
  user: User;
}

export interface DeleteUserAction {
  type: 'delete-user';
  userId: number;
}

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private readonly stateSubject = new BehaviorSubject<UsersState>(this.createInitialState());

  constructor(private readonly notificationService: NotificationService) {}

  readonly state$ = this.stateSubject.asObservable();
  readonly users$ = this.select((state) => state.users);
  readonly filters$ = this.select((state) => state.filters);
  readonly loading$ = this.select((state) => state.loading);
  readonly error$ = this.select((state) => state.error);
  readonly selectedUser$ = this.select((state) => (state.selectedUserId ? state.users.find((user) => user.id === state.selectedUserId) ?? null : null));
  readonly filteredUsers$ = combineLatest([this.users$, this.filters$]).pipe(
    map(([users, filters]: [User[], UserFilters]) => this.applyFilters(users, filters)),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  dispatch(action: LoadUsersAction | SetFiltersAction | SelectUserAction | CreateUserAction | UpdateUserAction | DeleteUserAction): void {
    switch (action.type) {
      case 'load-users':
        this.loadUsers();
        break;
      case 'set-filters':
        this.setFilters(action.filters);
        break;
      case 'select-user':
        this.selectUser(action.userId);
        break;
      case 'create-user':
        this.createUser(action.user);
        break;
      case 'update-user':
        this.updateUser(action.user);
        break;
      case 'delete-user':
        this.deleteUser(action.userId);
        break;
    }
  }

  loadUsers() {
    this.setState({ loading: true, error: null });
    return of([...this.stateSubject.value.users]).pipe(
      delay(400),
      tap((users: User[]) => this.setState({ users, loading: false, error: null })),
      catchError((error: unknown) => {
        this.setState({ loading: false, error: error instanceof Error ? error.message : 'Unable to load users.' });
        return of([]);
      })
    );
  }

  getUsers() {
    return of([...this.stateSubject.value.users]);
  }

  getUserById(id: number) {
    return of(this.stateSubject.value.users.find((user) => user.id === id));
  }

  setFilters(filters: UserFilters): void {
    this.setState({ filters });
  }

  selectUser(id: number): void {
    this.setState({ selectedUserId: id });
  }

  createUser(user: User) {
    this.setState({ loading: true, error: null });
    const nextUser = { ...user, id: Date.now() };
    const nextUsers = [...this.stateSubject.value.users, nextUser];
    this.setState({ users: nextUsers, loading: false, error: null });
    this.notificationService.success(`User ${nextUser.name} created successfully.`);
    return of(nextUser).pipe(delay(300));
  }

  updateUser(user: User) {
    this.setState({ loading: true, error: null });
    const nextUsers = this.stateSubject.value.users.map((item: User) => (item.id === user.id ? user : item));
    this.setState({ users: nextUsers, loading: false, error: null });
    this.notificationService.info(`User ${user.name} updated.`);
    return of(user).pipe(delay(300));
  }

  deleteUser(id: number) {
    this.setState({ loading: true, error: null });
    const nextUsers = this.stateSubject.value.users.filter((user: User) => user.id !== id);
    this.setState({ users: nextUsers, loading: false, error: null });
    this.notificationService.warning('User deleted from the workspace.');
    return of(true).pipe(delay(300));
  }

  private createInitialState(): UsersState {
    return {
      users: [
        { id: 1, name: 'Alex Chen', email: 'alex@example.com', role: 'Admin', department: 'Engineering', status: 'Active' },
        { id: 2, name: 'Priya Singh', email: 'priya@example.com', role: 'Project Manager', department: 'Operations', status: 'Active' },
        { id: 3, name: 'Noah Patel', email: 'noah@example.com', role: 'Team Member', department: 'Product', status: 'Pending' },
        { id: 4, name: 'Mina Gomez', email: 'mina@example.com', role: 'Team Member', department: 'Support', status: 'Inactive' },
        { id: 5, name: 'Leo Brown', email: 'leo@example.com', role: 'Project Manager', department: 'Delivery', status: 'Active' }
      ],
      filters: { search: '', role: '', status: '' },
      loading: false,
      error: null,
      selectedUserId: null
    };
  }

  private select<T>(selector: (state: UsersState) => T): any {
    return this.state$.pipe(map(selector), shareReplay({ bufferSize: 1, refCount: true }));
  }

  private setState(partial: Partial<UsersState>): void {
    this.stateSubject.next({ ...this.stateSubject.value, ...partial });
  }

  private applyFilters(users: User[], filters: UserFilters): User[] {
    const normalizedSearch = filters.search.trim().toLowerCase();
    return users.filter((user) => {
      const matchesSearch = !normalizedSearch || `${user.name} ${user.email}`.toLowerCase().includes(normalizedSearch);
      const matchesRole = !filters.role || user.role === filters.role;
      const matchesStatus = !filters.status || user.status === filters.status;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }
}
